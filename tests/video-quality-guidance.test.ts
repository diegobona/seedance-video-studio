import assert from 'node:assert/strict'
import test from 'node:test'
import { appendVideoQualityGuidance, MAX_PAID_USER_VIDEO_PROMPT_LENGTH, VIDEO_QUALITY_GUIDANCE } from '../src/lib/video-quality-guidance'

test('plain prompts retain explicit color choices and receive anatomy guidance only once', () => {
  for (const prompt of [
    'A woman dances. Keep the warm yellow candlelight and sunset.',
    '一个女孩转身微笑，画面不要偏黄。',
    'An empty landscape in a blue cartoon style.',
  ]) {
    const result = appendVideoQualityGuidance(prompt)
    assert.equal(result.slice(0, prompt.length), prompt)
    assert.equal(result.slice(prompt.length), '\n\n' + VIDEO_QUALITY_GUIDANCE)
    assert.equal(appendVideoQualityGuidance(result), result)
  }
  assert.doesNotMatch(VIDEO_QUALITY_GUIDANCE, /yellow|white balance|color grading|neutral lighting/i)
})

test('structured prompts keep fixed visual constraints out of sound and music', () => {
  const visual = 'Use <Picture 1> as the opening frame at 0.00 seconds in [Shot 1].\n\nintegrated_multimodal_description: [Shot 1] The person waves. At 00:03.000, [Shot 2] they smile.'
  const audio = '\n\noverall_soundscape: Breeze.\n\nnon_diegetic_music: Soft piano.'
  const result = appendVideoQualityGuidance(visual + audio)
  assert.equal(result, visual + '\n\n' + VIDEO_QUALITY_GUIDANCE + audio)
  assert.equal(appendVideoQualityGuidance(result), result)
  assert.ok(result.endsWith(audio), 'existing audio fields remain intact')
})

test('paid input budget includes the fixed suffix without truncation', () => {
  const prompt = 'x'.repeat(MAX_PAID_USER_VIDEO_PROMPT_LENGTH)
  const result = appendVideoQualityGuidance(prompt)
  assert.equal(result.length, 10000)
  assert.ok(result.startsWith(prompt))
  assert.equal(appendVideoQualityGuidance(prompt + 'x').length, 10001)
})
