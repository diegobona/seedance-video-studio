import assert from 'node:assert/strict';
import test from 'node:test';
import { createVideoPromptFeedback } from '../app/video-form-feedback.mjs';
import { TestDocument } from './helpers/preview-dom.mjs';

for (const zh of [false, true]) {
  test(`empty video prompt focuses the field and shows localized inline feedback (${zh ? 'zh' : 'en'})`, () => {
    const document = new TestDocument();
    const prompt = document.createElement('textarea');
    const error = document.createElement('p');
    error.id = 'prompt-error';
    error.hidden = true;
    prompt.setAttribute('aria-describedby', 'prompt-help');
    prompt.value = '  \n ';
    const feedback = createVideoPromptFeedback(prompt, error, { zh });
    assert.equal(feedback.validate(), false);
    assert.equal(document.activeElement, prompt);
    assert.equal(prompt.getAttribute('aria-invalid'), 'true');
    assert.equal(prompt.getAttribute('aria-describedby'), 'prompt-help prompt-error');
    assert.equal(error.hidden, false);
    assert.equal(error.textContent, zh ? '请先描述你想生成的视频。' : 'Please describe the video you want to create.');
    prompt.value = 'A fox running through a forest';
    prompt.dispatchEvent(new Event('input'));
    assert.equal(error.hidden, true);
    assert.equal(prompt.getAttribute('aria-invalid'), null);
    assert.equal(feedback.validate(), true);
    feedback.destroy();
    assert.equal(prompt.getAttribute('aria-describedby'), 'prompt-help');
  });
}
