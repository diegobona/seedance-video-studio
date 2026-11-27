// Added after the raw-prompt optimization decision and any DeepSeek rewrite.
// Keep color grading out of this default: explicit user lighting/color wins.
export const VIDEO_QUALITY_GUIDANCE = "Visual continuity and anatomy: For any people present, preserve each person's identity, facial features and body proportions throughout the video. Keep facial structure, eyes, mouth and teeth natural, with coherent expressions. Maintain anatomically coherent limbs, joints, hands and fingers, coordinated movement and believable contact with objects. Avoid unintended facial distortion, misplaced features, identity drift, extra or missing limbs or fingers, body intersections, flicker, ghosting and local deformation. Respect the requested visual style, deliberate transformations and character-specific anatomy. Do not add people."

export const VIDEO_QUALITY_PROMPT_OVERHEAD = VIDEO_QUALITY_GUIDANCE.length + 2
// The browser accepts at most 6,000 characters in "View prompt used".
// Reserve space for the fixed text rather than truncating a user's description.
export const MAX_OPTIMIZED_VIDEO_PROMPT_LENGTH = 6000 - VIDEO_QUALITY_PROMPT_OVERHEAD
export const MAX_PAID_USER_VIDEO_PROMPT_LENGTH = 10000 - VIDEO_QUALITY_PROMPT_OVERHEAD

export function appendVideoQualityGuidance(prompt: string): string {
  if (prompt.includes(VIDEO_QUALITY_GUIDANCE)) return prompt
  // H3's visual constraints belong in its visual section, never its music field.
  const soundscape = '\n\noverall_soundscape:'
  const structured = prompt.includes('integrated_multimodal_description: [Shot 1]')
    && prompt.includes(soundscape) && prompt.includes('\n\nnon_diegetic_music:')
  if (structured) return prompt.replace(soundscape, `\n\n${VIDEO_QUALITY_GUIDANCE}${soundscape}`)
  return `${prompt}\n\n${VIDEO_QUALITY_GUIDANCE}`
}
