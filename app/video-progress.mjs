// One presentation for actual provider percentages; no estimated percentage/ETA.
export function createVideoProgress(host) {
  const doc = host.ownerDocument;
  const root = doc.createElement('div'); root.dataset.videoProgress = ''; root.hidden = true;
  root.style.cssText = 'width:80%;max-width:520px;margin:16px auto;color:#83dfd9;font:600 14px/1.5 sans-serif;text-align:center;';
  const label = doc.createElement('span');
  const bar = doc.createElement('progress'); bar.max = 100;
  bar.setAttribute('aria-label', 'Video generation progress');
  bar.style.cssText = 'display:block;width:100%;height:10px;margin-top:8px;accent-color:#78dcd3;';
  root.append(label, bar); host.append(root);
  return {
    mount(host) { host.append(root); },
    reset({ visible = false } = {}) { root.hidden = !visible; bar.removeAttribute('value'); label.textContent = ''; },
    update(value) {
      if (typeof value !== 'number' || !Number.isFinite(value)) return;
      const progress = Math.max(0, Math.min(100, value));
      root.hidden = false; bar.value = progress; label.textContent = `${Math.round(progress)}%`;
    },
    destroy() { root.remove(); },
  };
}
