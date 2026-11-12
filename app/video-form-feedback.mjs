// An empty prompt is an invitation to complete the form, not a disabled action.
export function createVideoPromptFeedback(prompt, error, { zh = false } = {}) {
  const description = prompt.getAttribute('aria-describedby');
  if (error) prompt.setAttribute('aria-describedby', [description, error.id].filter(Boolean).join(' '));
  function clear() {
    prompt.removeAttribute('aria-invalid');
    if (error) { error.hidden = true; error.textContent = ''; }
  }
  function validate() {
    clear();
    if (prompt.value.trim()) return true;
    if (error) {
      error.textContent = zh ? '请先描述你想生成的视频。' : 'Please describe the video you want to create.';
      error.hidden = false;
    }
    prompt.setAttribute('aria-invalid', 'true');
    prompt.focus();
    return false;
  }
  const onInput = () => { if (prompt.value.trim()) clear(); };
  prompt.addEventListener('input', onInput);
  return { validate, clear, destroy() {
    prompt.removeEventListener('input', onInput);
    clear();
    if (description === null) prompt.removeAttribute('aria-describedby');
    else prompt.setAttribute('aria-describedby', description);
  } };
}
