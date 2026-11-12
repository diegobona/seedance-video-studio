import { createVideoFrameInputs } from './video-frame-inputs.mjs';
import { createReferenceMentions } from './reference-mentions.mjs';
import { SEEDANCE_VIDEO_EXAMPLES } from './seedance-video-examples.mjs';
import { REGISTERED_FREE_CREDITS_ENABLED } from './credit-policy.mjs'
import { CREDIT_PACKS, creditPackValue } from '../assets/credit-packs.mjs';
import { requestVideoGeneration, pollVideoGenerationTask, validateVideoReferenceFiles } from './video-generation.mjs';
import { saveVideoHandoff, readVideoHandoff, ACTIVE_VIDEO_TASK_KEY } from './studio-handoff.mjs';
import { videoReferenceFrameSize } from './video-reference-frame.mjs';
import {homeGenerationAction, initializeHomePurchase} from './home-purchase.mjs';
import {millisecondsUntilCreditReset} from './daily-credits.mjs';
import { guestDeviceHeaders } from '../assets/guest-device.mjs';
import { createPromptOptimizationControl } from './prompt-optimization.mjs';
import { syncVideoDurationOptions } from './guest-video.mjs';
import { preloadGuestVideoVerification } from './guest-video-verification.mjs';
import { adaptVideoExamplePrompt, videoExamplePrompt } from './video-example-prompt.mjs';
import { modelDisplayNames } from './model-display-names.mjs';
import { videoResolutionLabel } from './video-resolution-label.mjs';
import { createVideoWaitNotice } from './video-wait-notice.mjs';
import { elapsedTime } from './generation-preview.mjs';
import { createVideoProgress } from './video-progress.mjs';
import { createVideoPromptFeedback } from './video-form-feedback.mjs';
import { videoCreditCost } from './video-credit-pricing.mjs';
import { toDisplayCredits } from './credit-units.mjs';

export const HOME_VIDEO_EXAMPLES = SEEDANCE_VIDEO_EXAMPLES.slice(0, 3);

export function initializeHomeVideo(root = document.querySelector('[data-home-video]'), {
  fetchImpl = fetch, requestImpl = requestVideoGeneration, pollImpl = pollVideoGenerationTask,
} = {}) {
  if (!root) return () => {};
  const zh = document.documentElement.lang.startsWith('zh');
  const text = (en, cn) => zh ? cn : en;
  const el = name => root.querySelector(`[data-home-${name}]`);
  const form = el('form'), prompt = el('prompt'), duration = el('duration'), ratio = el('ratio'), resolution = el('resolution');
  const promptFeedback = createVideoPromptFeedback(prompt, el('prompt-error'), { zh });
  const videoProgress = createVideoProgress(el('pending'));
  const promptOptimization = createPromptOptimizationControl(prompt, { zh });
  const mentions = createReferenceMentions(prompt, { zh, onError: value => message(value, true) });
  const input = el('file'), reference = el('reference');
  const grid = el('reference-grid') || Object.assign(document.createElement('div'), { className: 'home-reference-grid' });
  if (!grid.parentNode) { grid.dataset.homeReferenceGrid = ''; reference.append(grid); }
  const referenceTab = root.querySelector('[data-home-mode="reference"]');
  const originalReferenceTabLabel = referenceTab.textContent;
  const framesTab = referenceTab.cloneNode(false); framesTab.dataset.homeMode = 'frames';
  framesTab.textContent = text('First & last frame', '首尾帧'); framesTab.hidden = true; referenceTab.after(framesTab);
  const frames = createVideoFrameInputs({ before: reference, zh, onChange: () => { draftEdited = true; update(); }, onError: value => message(value, true) });
  input.multiple = true;
  el('thumb')?.remove(); el('remove')?.remove();
  const submit = el('generate'), status = el('status'), player = el('player');
  const pending = el('pending'), result = el('result'), examples = el('examples');
  const modelOption = [...el('model').options].find(option => option.value === 'minimax-h3') || el('model').options[0];
  const originalModelLabel = modelOption.textContent;
  const referenceHint = el('choose').querySelector('small'), originalReferenceHint = referenceHint?.textContent;
  let references = [], mode = 'text', busy = false, disposed = false, draftEdited = false;
  let submissionStatus = '';
  let guest = false, remaining = null, taskId = '', completed = false, controller = null, selectedExample = 0, pendingTask = false;
  let authenticated = false;
  let paidRemaining=0, bonusRemaining=0, freeBudgetBlocked=false, purchaseBusy=false, balanceVersion=0, balanceController, dailyTimer;
  let guestVideoModelName = '', guestMaxReferences = 5, guestVideoResolutionLabel = '';
  let restoreReady=Promise.resolve(), restoreFailed=false;
  const elapsedLabel = root.querySelector('.home-live-dot');
  const videoWaitNotice = createVideoWaitNotice({ host: el('preview'), before: el('example-pagination') || result, isAuthenticated: () => authenticated, zh,
    onElapsed: milliseconds => {
      if (!elapsedLabel) return;
      elapsedLabel.hidden = milliseconds === null;
      elapsedLabel.textContent = milliseconds === null ? ''
        : text('Waiting ', '已等待 ') + elapsedTime(0, milliseconds, true);
      elapsedLabel.style.fontVariantNumeric = 'tabular-nums';
    },
  });
  const listeners = [];
  const listen = (node, event, handler) => { node?.addEventListener(event, handler); listeners.push(() => node?.removeEventListener(event, handler)); };
  const warmVerification = () => { if (guest && authenticated) void preloadGuestVideoVerification(); };
  listen(form, 'focusin', warmVerification);
  listen(form, 'pointerdown', warmVerification);
  function message(value, error = false) { status.textContent = value; status.classList.toggle('is-error', error); }
  const trialUsedUp = () => authenticated && guest && remaining !== null && remaining < 5;
  const videoCost = () => videoCreditCost({ duration: Number(duration.value), resolution: resolution.value }) ?? 5;
  const availableCredits = () => guest || freeBudgetBlocked ? paidRemaining : remaining;
  const action = () => !authenticated ? 'auth' : guest && remaining !== null && remaining < 5 ? 'buy'
    : homeGenerationAction({guest,remaining,duration:videoCost(),freeBudgetBlocked,paidRemaining});
  const referenceLimit = () => guest ? guestMaxReferences : 9;
  const singleReferenceMessage = () => text('This trial supports 1 reference image. Remove extra images to continue.', '本次试用支持 1 张参考图，请移除多余图片后继续。');
  const referenceLimitMessage = () => guest && referenceLimit() === 5 ? text('Use up to 5 reference images.', '最多上传 5 张参考图。') : referenceLimit() === 1 ? singleReferenceMessage() : text('Seedance 2.5 supports up to 9 reference images.', 'Seedance 2.5 最多支持 9 张参考图。');
  function update() {
    framesTab.hidden = guest && guestMaxReferences !== 5;
    referenceTab.textContent = (!guest || guestMaxReferences === 5) ? text('Multi-image reference', '多图参考') : originalReferenceTabLabel;
    frames.update({ visible: mode === 'frames', maxBytes: (guest ? 10 : 5) * 1024 * 1024, disabled: busy || pendingTask || purchaseBusy });
    const showSignup = trialUsedUp() && !busy && !pendingTask;
    if (el('example-source')) el('example-source').hidden = busy || pendingTask || completed;
    if (el('example-pagination')) el('example-pagination').hidden = busy || pendingTask || completed;
    syncVideoDurationOptions(duration, guest, seconds => text(`${seconds} seconds`, `${seconds} 秒`));
    if (el('duration-hint')) el('duration-hint').hidden = !guest;
    for (const option of duration.options) option.disabled = guest && Number(option.value) !== 5;
    if (guest && !busy && !pendingTask) duration.value = '5';
    if (guest && !busy && !pendingTask) resolution.value = '768p';
    resolution.disabled = guest || busy || pendingTask || purchaseBusy;
    for (const option of resolution.options) option.disabled = guest && option.value !== '768p';
    if (!busy && !pendingTask) prompt.value = adaptVideoExamplePrompt(prompt.value, duration.value, zh ? 'zh' : 'en');
    promptOptimization.update({ guest, busy: busy || pendingTask || purchaseBusy });
    mentions.update({ enabled: (!guest || guestMaxReferences === 5) && mode === 'reference' && !busy && !pendingTask && !purchaseBusy, references });
    const next=action();
    const referencesOverLimit = mode === 'reference' && references.length > referenceLimit();
    submit.disabled = busy || pendingTask || purchaseBusy;
    submit.setAttribute('aria-busy', String(busy || pendingTask || purchaseBusy));
    submit.textContent = purchaseBusy ? text('Opening checkout…','正在打开付款…')
      : busy || pendingTask ? submissionStatus || text('Generating…', '正在生成…')
      : next==='auth' ? text(`Generate | ${toDisplayCredits(videoCost())} Credits`, `生成 | ${toDisplayCredits(videoCost())} 积分`)
      : text('Generate', '生成');
    el('exhausted').hidden = true;
    const accountNotice=el('account-notice');
    if(accountNotice){accountNotice.hidden=true;accountNotice.textContent=REGISTERED_FREE_CREDITS_ENABLED && freeBudgetBlocked
      ? text('Today’s free allowance is used up. Wait for the daily reset, or use purchased credits.','今日免费额度已用完，可等待积分每日重置，或使用购买积分继续。')
      : text(`This video needs ${toDisplayCredits(videoCost())} credits. Balance: ${toDisplayCredits(remaining ?? 0)}. Add ${toDisplayCredits(Math.max(0,videoCost()-(remaining??0)))} credits to continue.`, `本次视频需 ${toDisplayCredits(videoCost())} 积分，当前余额 ${toDisplayCredits(remaining ?? 0)} 积分，还差 ${toDisplayCredits(Math.max(0,videoCost()-(remaining??0)))} 积分。`);}
    duration.disabled = ratio.disabled = prompt.disabled = input.disabled = el('model').disabled = busy || pendingTask || purchaseBusy;
    root.querySelectorAll('[data-home-mode]').forEach(button => { button.disabled = busy || pendingTask || purchaseBusy; button.setAttribute('aria-pressed', String(button.dataset.homeMode === mode)); });
    el('choose').disabled = busy || pendingTask || purchaseBusy || references.length >= referenceLimit();
    input.multiple = referenceLimit() > 1;
    modelOption.textContent = guest ? guestVideoModelName || 'MiniMax H3' : 'Seedance 2.5';
    grid.querySelectorAll('button').forEach(button => { button.disabled = busy || pendingTask || purchaseBusy; });
    reference.hidden = mode !== 'reference';
    const square = [...ratio.options].find(option => option.value === '1:1');
    if (square) square.disabled = false;
    const frame = videoReferenceFrameSize(ratio.value);
    grid.querySelectorAll('img').forEach(image => { image.style.aspectRatio = `${frame.width} / ${frame.height}`; });
    if (el('reference-count')) el('reference-count').textContent = `${references.length} / ${referenceLimit()}`;
    el('filename').textContent = referenceLimit() === 1
      ? text('Choose or paste one image', '选择或粘贴一张参考图')
      : references.length ? text('Add more images', '继续添加参考图') : text('Choose or paste images', '选择或粘贴参考图');
    if (referenceHint) referenceHint.textContent = referenceLimit() === 1
      ? text('1 first-frame image · PNG / JPEG / WebP · 10 MB', '1 张首帧参考图 · PNG / JPEG / WebP · 最大 10 MB') : guest ? text('1–5 images · PNG / JPEG / WebP · 10 MB each', '1–5 张参考图 · PNG / JPEG / WebP · 每张最大 10 MB') : text('1–9 images · PNG / JPEG / WebP · 5 MB each', '1–9 张参考图 · PNG / JPEG / WebP · 每张最大 5 MB');
    if (referencesOverLimit && !busy && !pendingTask) message(referenceLimitMessage(), true);
    else if ([singleReferenceMessage(), referenceLimitMessage()].includes(status.textContent)) message(text('Reference images ready.', '参考图已就绪。'));
    const summaryValue = (node, before, value, after='') => {
      const strong = document.createElement('strong'); strong.textContent = value;
      node.replaceChildren(before,strong,after);
    };
    if (!authenticated) el('balance').textContent = text('Balance shown after sign-in', '登录后显示余额');
    else if (guest) el('balance').textContent = remaining === null ? text('Available — seconds', '可用 — 秒') : text(`${remaining} free seconds remaining`, `实际剩余 ${remaining} 秒免费额度`);
    else summaryValue(el('balance'), text('Available ', '可用 '), availableCredits() === null ? '—' : String(toDisplayCredits(availableCredits())), text('', ' 积分'));
    const visibleBalance = guest ? remaining : availableCredits();
    el('balance').classList.toggle('is-insufficient', authenticated && visibleBalance !== null && visibleBalance < videoCost() && !busy && !pendingTask);
    if (authenticated && guest) el('cost').textContent = text(`This video: ${duration.value}s free`, `本次免费 ${duration.value} 秒`);
    else summaryValue(el('cost'), text('Cost ', '本次消耗 '), String(toDisplayCredits(videoCost())), text(' credits', ' 积分'));
    el('balance').title = !guest && authenticated ? text(`Balance: ${toDisplayCredits(bonusRemaining)} video bonus · ${toDisplayCredits(paidRemaining)} purchased credits`, `余额：${toDisplayCredits(bonusRemaining)} 视频赠送积分 · ${toDisplayCredits(paidRemaining)} 购买积分`) : '';
  }
  function acceptCredits(credits) {
    if (!credits) return;
    remaining = credits.remaining;
    if (credits.context) guest = credits.context === 'guest-video';
    if(credits.context==='account'||credits.context==='guest-video')window.dispatchEvent(new CustomEvent('seedance:credits-updated',{detail:credits}));
    update();
  }
  async function loadBalance() {
    const version=++balanceVersion;balanceController?.abort();const controller=new AbortController();balanceController=controller;
    try {
      const response = await fetchImpl('/api/credits/balance?guest_video=1', { headers: await guestDeviceHeaders(), credentials: 'same-origin',cache:'no-store',signal:controller.signal });
      const payload = await response.json();
      if (!disposed && version===balanceVersion && response.ok && Number.isSafeInteger(payload.credits?.remaining)) {
        guest = payload.credits.guest === true; remaining = payload.credits.remaining;
        authenticated = payload.credits.authenticated === true;
        guestVideoModelName = guest && typeof payload.credits.videoModelName === 'string' ? payload.credits.videoModelName : '';
        guestMaxReferences = guest ? payload.credits.maxReferences === 1 ? 1 : 5 : 9;
        guestVideoResolutionLabel = guest && payload.credits.videoResolutionLabel === '768P' ? '768P' : '';
        paidRemaining=payload.credits.paidRemaining||0;bonusRemaining=payload.credits.bonusRemaining||0;update();
        clearTimeout(dailyTimer);if(REGISTERED_FREE_CREDITS_ENABLED&&!guest)dailyTimer=setTimeout(()=>{freeBudgetBlocked=false;void loadBalance();},millisecondsUntilCreditReset());
        const intro=document.querySelector('.home-intro-copy');
        if(intro){intro.dataset.trialState=authenticated?'account':'guest';
          const trialOffer=intro.querySelector('.home-trial-offer');if(trialOffer)trialOffer.hidden=authenticated;
          const purchaseOffer=intro.querySelector('[data-home-account-offer]');
          if(purchaseOffer){
            purchaseOffer.querySelector('[data-home-pack-price]').textContent=`US$${creditPackValue(CREDIT_PACKS[0]).price}`;
            purchaseOffer.hidden=!authenticated;
          }
          const memberOffer=intro.querySelector('.home-member-offer');if(memberOffer)memberOffer.hidden=!REGISTERED_FREE_CREDITS_ENABLED||!guest;
          const networkLimit=root.querySelector('.home-network-limit');if(networkLimit)networkLimit.hidden=!REGISTERED_FREE_CREDITS_ENABLED;}
      }
    } catch { /* The protected submit endpoint remains authoritative. */ }
  }
  function useExample(index, fillPrompt = false) {
    if (busy || pendingTask || purchaseBusy) return;
    selectedExample = index;
    const example = HOME_VIDEO_EXAMPLES[index];
    if (!completed) {
      player.src = example.src; player.poster = example.poster; player.muted = true; player.loop = false;
      el('example-title').textContent = example.title[zh ? 1 : 0];
      void player.play().catch(() => {});
    }
    el('example-count').textContent = `${String(index + 1).padStart(2, '0')} / ${String(HOME_VIDEO_EXAMPLES.length).padStart(2, '0')}`;
    root.querySelectorAll('[data-home-example-dot]').forEach(button => {
      button.setAttribute('aria-pressed', String(Number(button.dataset.homeExampleDot) === index));
    });
    if (fillPrompt) {
      draftEdited=true;
      const requestedDuration = String(example.durationSeconds || 5);
      duration.value = Array.from(duration.options).some(option => option.value === requestedDuration && !option.disabled) ? requestedDuration : '5';
      prompt.value = videoExamplePrompt(example, duration.value, zh ? 'zh' : 'en');
      promptFeedback.clear();
      ratio.value = '16:9'; mode = 'text';
      update(); prompt.focus(); root.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
  function renderReferences() {
    grid.replaceChildren();
    for (const [index,item] of references.entries()) {
      const card = Object.assign(document.createElement('div'), { className: 'home-reference-item' });
      const image = Object.assign(document.createElement('img'), { src: item.url, alt: text(`Image ${index + 1}: ${item.file.name}`, `参考图 ${index + 1}：${item.file.name}`) });
      const label = Object.assign(document.createElement('span'), { textContent: text(`Image ${index + 1}`, `参考图 ${index + 1}`) });
      const remove = Object.assign(document.createElement('button'), { type: 'button', textContent: '×' });
      remove.dataset.homeRemoveReference = String(index);
      remove.setAttribute('aria-label', text(`Remove reference image ${index + 1}`, `移除参考图 ${index + 1}`));
      card.append(image,label,remove); grid.append(card);
    }
  }
  function addFiles(incoming, { restoring = false } = {}) {
    if (busy || pendingTask || purchaseBusy && !restoring || !incoming.length) return false;
    if (incoming.length + references.length > referenceLimit()) { message(referenceLimitMessage(), true); return false; }
    try { validateVideoReferenceFiles(incoming, { existingCount: references.length, maxBytes: (guest ? 10 : 5) * 1024 * 1024 }); }
    catch (error) { message(error.message, true); return false; }
    references.push(...incoming.map(file => ({ file, url: URL.createObjectURL(file) })));
    if (!restoring) draftEdited = true;
    message(text('Reference images ready.', '参考图已就绪。'));
    renderReferences(); update(); return true;
  }
  const draft = () => ({ prompt: prompt.value, duration: Number(duration.value), resolution: resolution.value, aspectRatio: ratio.value, mode,
    optimizePrompt: promptOptimization.choice, files: mode === 'frames' ? frames.files : references.map(item => item.file), taskId });
  listen(window,'seedance:home-before-leave',event=>{event.detail.promises.push(restoreReady.then(()=>{
    if(busy&&!taskId)throw Error('Wait for the current submission');
    if(restoreFailed&&!draftEdited)throw Error('Restore the references before leaving');
    return saveVideoHandoff(draft());
  }));});
  listen(window,'seedance:home-purchase-state',event=>{purchaseBusy=event.detail.busy;update();});
  listen(window,'seedance:auth-changed',()=>{freeBudgetBlocked=false;remaining=null;void loadBalance();});
  listen(window,'seedance:account-changed',()=>{freeBudgetBlocked=false;remaining=null;void loadBalance();});
  listen(window,'seedance:payment-verified',()=>{void loadBalance();});
  listen(window,'focus',()=>{void loadBalance();});
  async function handoff(event) {
    event.preventDefault();
    await openWorkspace(event.currentTarget.href);
  }
  async function openWorkspace(href) {
    try { await saveVideoHandoff(draft()); controller?.abort(); window.location.assign(href); }
    catch { message(text('Could not transfer the draft. Please try again.', '草稿暂时无法转入工作台，请重试。'), true); }
  }
  document.querySelectorAll('[data-video-workbench]').forEach(link => listen(link, 'click', handoff));
  async function run(resume = '', paidOnly=false) {
    if (busy || disposed) return;
    const captured = draft();
    submissionStatus = text(resume ? 'Checking generation progress…' : 'Preparing your video…', resume ? '正在查看生成进度…' : '正在准备生成…');
    videoProgress.reset({ visible: true });
    promptOptimization.start({ pending: !resume });
    if (resume) pendingTask = true;
    busy = true; completed = false; controller = new AbortController();
    videoWaitNotice.start(resume);
    pending.hidden = false; result.hidden = true; examples.hidden = true; player.hidden = true; player.pause();
    el('example-title').textContent = text('Your video', '你的视频');
    message(text(resume ? 'Checking your video…' : 'Preparing your video…', resume ? '正在查看生成进度…' : '正在准备生成…')); update();
    if (matchMedia('(max-width: 760px)').matches) el('preview').scrollIntoView({ behavior: 'smooth', block: 'start' });
    try {
      if (!resume) await saveVideoHandoff(captured).catch(() => {});
      const common = { fetchImpl, signal: controller.signal, onStatus(updateState) {
        if (disposed) return;
        acceptCredits(updateState.credits);
        videoProgress.update(updateState.progress);
        const value = updateState.status === 'verifying' ? text('Verifying security…', '正在安全验证…')
          : updateState.status === 'submitting' ? text('Submitting your request…', '正在提交生成请求…')
          : updateState.status === 'queued' ? text('Queued for generation…', '已排队，等待生成…')
          : updateState.status === 'running' ? text('Generating your video…', '正在生成视频…') : text('Checking generation progress…', '正在查看生成进度…');
        submissionStatus = value; update();
        el('pending-text').textContent = value; message(value);
      } };
      const video = resume ? await pollImpl({ ...common, taskId: resume }) : await requestImpl({ ...common,
        guest, optimizePrompt: captured.optimizePrompt,
        inputMode: !guest || guestMaxReferences === 5 ? captured.mode : undefined,
        onPromptOptimization: (status, text) => promptOptimization.result(status, text),
        prompt: captured.prompt, duration: captured.duration, resolution: captured.resolution, aspectRatio: captured.aspectRatio,
        referenceFiles: captured.mode!=='text'?captured.files:[],paidOnly,
        onTask(id) {
          taskId = id; pendingTask = true;
          videoWaitNotice.bindTask(id);
          const recovery = pending.querySelector('[data-creation-recovery]') || document.createElement('a');
          recovery.dataset.creationRecovery = '';
          recovery.hidden = !authenticated;
          recovery.href = text('/creations', '/zh/creations');
          recovery.textContent = text('You can return later · My creations ↗', '可稍后回来查看 · 我的作品 ↗');
          pending.append(recovery);
          try { sessionStorage.setItem(ACTIVE_VIDEO_TASK_KEY, id); sessionStorage.setItem('seedance:video:active-model', 'minimax-h3'); } catch { /* Current-page polling still works without storage. */ }
        },
      });
      if (disposed) return;
      acceptCredits(video.credits); completed = true; pendingTask = false;
      videoWaitNotice.stop({ clearSaved: true, completed: true, onReadyClick: () => el('preview').scrollIntoView({ behavior: 'smooth', block: 'center' }) });
      player.src = video.videoUrl; player.muted = false; player.loop = false; player.hidden = false;
      pending.hidden = true; result.hidden = false;
      el('download').href = video.videoUrl;
      el('example-title').textContent = text('Your video', '你的视频');
      sessionStorage.removeItem(ACTIVE_VIDEO_TASK_KEY); sessionStorage.removeItem('seedance:video:active-model');
      message(text('Your video is ready. Download it or continue in the workspace.', '视频已生成，可下载或进入工作台继续创作。'));
    } catch (error) {
      if (disposed || error.name === 'AbortError') return;
      acceptCredits(error.credits);
      videoWaitNotice.stop({ clearSaved: Boolean(error.terminal || error.status === 404 || error.code === 'INVALID_VIDEO_TASK' || !taskId) });
      if(['FREE_BUDGET_EXCEEDED','NETWORK_FREE_BUDGET_EXCEEDED'].includes(error.code))freeBudgetBlocked=true;
      if(error.code==='AUTH_REQUIRED'){window.dispatchEvent(new CustomEvent('seedance:home-auth',{detail:{mode:'login'}}));}
      if (error.terminal || error.status === 404 || error.code === 'INVALID_VIDEO_TASK') { sessionStorage.removeItem(ACTIVE_VIDEO_TASK_KEY); taskId = ''; pendingTask = false; }
      pending.hidden = true;
      if (taskId) { el('resume').hidden = false; message(text('Your task is saved. Continue checking or open the workspace.', '任务已保存，可继续查看进度或进入工作台。')); }
      else { examples.hidden = false; player.hidden = false; useExample(selectedExample); message(error.message || text('Please try again.', '请重试。'), true); }
    } finally { busy = false; submissionStatus = ''; if (!completed && !taskId) useExample(selectedExample); update(); if (!disposed) void loadBalance(); }
  }
  listen(form, 'submit', event => {
    event.preventDefault();
    if (submit.disabled) return;
    const next=action();
    if(next==='auth'){window.dispatchEvent(new CustomEvent('seedance:home-auth',{detail:{mode:'register'}}));return;}
    if (mode === 'frames' && frames.files.length > 1 && resolution.value === '1080p') {
      message(text('1080P enhanced output supports a first frame only. Remove the last frame or choose 768P.', '1080P 增强输出仅支持首帧。请移除尾帧或选择 768P。'), true);
      resolution.focus(); return;
    }
    if(next==='buy'){window.dispatchEvent(new CustomEvent('seedance:home-buy',{detail:{requiredCredits:videoCost(),availableCredits:availableCredits()}}));return;}
    if (!promptFeedback.validate()) return;
    if (mode === 'reference' && (!references.length || references.length > referenceLimit())) {
      message(references.length ? referenceLimitMessage() : text('Please add a reference image.', '请先添加参考图片。'), true);
      (references.length ? grid.querySelector('button') : el('choose'))?.focus(); return;
    }
    if (mode === 'frames' && !frames.valid) {
      message(text('Please add a first-frame image.', '请先添加首帧图片。'), true);
      frames.root.querySelector('[data-frame-choose="first"]').focus(); return;
    }
    videoWaitNotice.prepareNotifications();
    taskId = ''; void run('',next==='paid-generate');
  });
  const edit = () => { draftEdited = true; update(); };
  listen(prompt, 'input', edit); listen(duration, 'change', edit); listen(ratio, 'change', edit); listen(resolution, 'change', edit);
  listen(input, 'change', () => { addFiles([...(input.files || [])]); input.value = ''; });
  listen(el('choose'), 'click', () => input.click());
  listen(grid, 'click', event => {
    const button = event.target.closest('[data-home-remove-reference]');
    if (!button || busy || pendingTask || purchaseBusy) return;
    const index = Number(button.dataset.homeRemoveReference);
    if (!Number.isInteger(index) || !references[index]) return;
    if (!mentions.beforeRemove(index)) return;
    URL.revokeObjectURL(references[index].url); references.splice(index,1); draftEdited = true;
    renderReferences(); update();
  });
  listen(el('resume'), 'click', () => { videoWaitNotice.prepareNotifications(); el('resume').hidden = true; void run(taskId); });
  root.querySelectorAll('[data-home-mode]').forEach(button => listen(button, 'click', () => { mode = button.dataset.homeMode; edit(); }));
  listen(player, 'ended', () => {
    if (!busy && !pendingTask && !completed && !disposed) useExample((selectedExample + 1) % HOME_VIDEO_EXAMPLES.length);
  });
  listen(el('try'), 'click', () => useExample(selectedExample, true));
  root.querySelectorAll('[data-home-example-dot]').forEach(button => {
    listen(button, 'click', () => { if (!completed) useExample(Number(button.dataset.homeExampleDot)); });
  });
  document.querySelectorAll('[data-home-focus]').forEach(link => listen(link, 'click', event => {
    event.preventDefault(); root.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (!busy && !pendingTask) prompt.focus({ preventScroll: true });
  }));
  listen(root, 'paste', event => {
    if (mode === 'text' || busy || pendingTask || purchaseBusy) return;
    const incoming = [...(event.clipboardData?.files || [])].filter(item => item.type.startsWith('image/'));
    if (incoming.length && (mode === 'frames' ? frames.paste(incoming) : addFiles(incoming))) event.preventDefault();
  });
  const restore = readVideoHandoff({ consume: false,maxAgeMs:24*60*60*1000 }).then(value => {
    if (!value || disposed || draftEdited) return;
    prompt.value = value.prompt; duration.value = String(value.duration); resolution.value = value.resolution; ratio.value = value.aspectRatio; mode = value.mode;
    promptOptimization.choice = value.optimizePrompt;
    const files = value.files ?? (value.file ? [value.file] : []);
    if (mode === 'frames') frames.setFiles(files);
    else if (files.length && !addFiles(files, { restoring: true })) restoreFailed = true; update();
  }).catch(() => {restoreFailed=true;message(text('Could not restore your draft. Please reselect your reference images.','无法恢复草稿，请重新选择参考图。'),true);});
  restoreReady=restore;
  useExample(0); update(); void loadBalance();
  void restore.then(() => {
    const active = sessionStorage.getItem(ACTIVE_VIDEO_TASK_KEY);
    if (active && !disposed) { taskId = active; void run(active); }
  });
  const cleanup = () => { mentions.destroy(); promptFeedback.destroy(); frames.destroy(); framesTab.remove(); referenceTab.textContent = originalReferenceTabLabel; promptOptimization.destroy(); disposed = true; controller?.abort();videoWaitNotice.destroy();balanceVersion++;balanceController?.abort();clearTimeout(dailyTimer); references.forEach(item => URL.revokeObjectURL(item.url)); listeners.forEach(remove => remove()); };
  listen(window, 'pagehide', cleanup);
  return cleanup;
}

if (typeof document !== 'undefined') {
  initializeHomePurchase();
  let cleanup = initializeHomeVideo();
  window.addEventListener('pageshow', event => { if (event.persisted) { cleanup(); cleanup = initializeHomeVideo(); } });
}
