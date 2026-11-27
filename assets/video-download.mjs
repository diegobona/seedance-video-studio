import { openCreditPurchase } from './credit-checkout.mjs';

const TASK_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function ownDownloadUrl(value, taskId, eventTarget) {
  try {
    const origin = eventTarget.location.origin;
    const url = new URL(value, origin);
    return url.origin === origin && !url.username && !url.password
      && url.pathname === '/api/creations/media'
      && url.searchParams.get('id') === taskId && url.searchParams.get('download') === '1'
      ? url.href : null;
  } catch { return null; }
}

// Download permission comes from the server's purchase history, never the
// current balance. The media endpoint independently enforces this permission.
/**
 * @param {HTMLAnchorElement} link
 * @param {{ taskId?: string, downloadUrl?: string | null, downloadLocked?: boolean,
 *   bonusVideo?: boolean, player?: HTMLVideoElement, locale?: string,
 *   eventTarget?: Window, fetchImpl?: typeof fetch, openPurchase?: typeof openCreditPurchase,
 *   updateLabel?: boolean, onState?: (state: { bonusVideo: boolean, downloadLocked: boolean,
 *     downloadUrl: string | null, mediaUrl?: string }) => void }} options
 */
export function bindVideoDownload(link, {
  taskId, downloadUrl, downloadLocked, bonusVideo = false, player,
  locale = 'en', eventTarget = window, fetchImpl = globalThis.fetch,
  openPurchase = openCreditPurchase, onState = (_state) => {}, updateLabel = true,
} = {}) {
  if (!link) return () => {};
  const zh = locale === 'zh';
  const bonus = bonusVideo === true || downloadLocked === true;
  const originalControls = player?.getAttribute('controlslist') || '';
  let disposed = false, busy = false, refreshPromise;
  let state = { bonusVideo: bonus, downloadLocked: bonus && downloadLocked !== false,
    downloadUrl: bonus ? ownDownloadUrl(downloadUrl, taskId, eventTarget) : downloadUrl || link.href };
  if (bonus && !state.downloadUrl) state.downloadLocked = true;

  const notifyState = () => { if (!disposed) onState({ ...state, downloadUrl: state.downloadLocked ? null : state.downloadUrl }); };

  function render(next) {
    if (disposed) return;
    state = next;
    const locked = state.downloadLocked;
    link.href = locked ? `${zh ? '/zh' : ''}/checkout` : state.downloadUrl;
    if (updateLabel) link.textContent = locked ? zh ? '解锁下载' : 'Unlock download' : zh ? '下载' : 'Download';
    if (locked) {
      link.setAttribute('aria-haspopup', 'dialog');
      link.removeAttribute('target');
      link.removeAttribute('download');
    } else link.removeAttribute('aria-haspopup');
    if (player) {
      const controls = new Set(originalControls.split(/\s+/).filter(value => value && value !== 'nodownload'));
      if (locked) controls.add('nodownload');
      if (controls.size) player.setAttribute('controlslist', [...controls].join(' '));
      else player.removeAttribute('controlslist');
    }
    // A React owner may rebind and dispose this handler when onState renders.
    // Complete an in-flight click decision before publishing its new state.
    if (!busy) notifyState();
  }

  async function refresh() {
    if (!bonus || disposed) return state;
    if (refreshPromise) return refreshPromise;
    refreshPromise = (async () => {
      try {
        if (!TASK_ID.test(String(taskId || ''))) throw new Error('Invalid video');
        const response = await fetchImpl(`/api/creations?id=${encodeURIComponent(taskId)}`, {
          method: 'GET', credentials: 'same-origin', cache: 'no-store', headers: { accept: 'application/json' },
        });
        if (!response.ok) throw new Error('Video access could not be checked');
        const { item } = await response.json();
        const verifiedUrl = ownDownloadUrl(item?.downloadUrl, taskId, eventTarget);
        const unlocked = item?.downloadLocked === false && Boolean(verifiedUrl);
        render({ bonusVideo: true, downloadLocked: !unlocked,
          downloadUrl: unlocked ? verifiedUrl : null, ...(item?.mediaUrl ? { mediaUrl: item.mediaUrl } : {}) });
      } catch {
        render({ bonusVideo: true, downloadLocked: true, downloadUrl: null });
      }
      return state;
    })();
    try { return await refreshPromise; } finally { refreshPromise = null; }
  }

  async function clicked(event) {
    if (!state.downloadLocked) return;
    event.preventDefault();
    if (busy || disposed) return;
    busy = true;
    link.setAttribute('aria-busy', 'true');
    try {
      const verified = await refresh();
      if (disposed) return;
      if (!verified.downloadLocked && verified.downloadUrl) eventTarget.location.assign(verified.downloadUrl);
      else {
        notifyState();
        await openPurchase({ locale, eventTarget });
      }
    } catch {
      if (!disposed) link.title = zh ? '无法打开积分套餐，请重试。' : 'Could not open credit packs. Please try again.';
    } finally {
      busy = false;
      if (!disposed) { link.removeAttribute('aria-busy'); notifyState(); }
    }
  }

  const refreshOnReturn = () => { void refresh(); };
  const contextMenu = event => { if (state.downloadLocked) event.preventDefault(); };
  render(state);
  link.addEventListener('click', clicked);
  player?.addEventListener('contextmenu', contextMenu);
  if (bonus) {
    eventTarget.addEventListener('focus', refreshOnReturn);
    eventTarget.addEventListener('seedance:payment-verified', refreshOnReturn);
  }
  return () => {
    disposed = true;
    link.removeEventListener('click', clicked);
    player?.removeEventListener('contextmenu', contextMenu);
    eventTarget.removeEventListener('focus', refreshOnReturn);
    eventTarget.removeEventListener('seedance:payment-verified', refreshOnReturn);
  };
}
