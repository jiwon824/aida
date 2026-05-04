const FORM_CONTROL_TAGS = new Set(['INPUT', 'TEXTAREA', 'BUTTON', 'SELECT'])

export type StoryKeyboardAdvanceInput = {
  code: string
  targetTagName?: string | null
}

export function shouldAdvanceStoryFromKeyboard({
  code,
  targetTagName,
}: StoryKeyboardAdvanceInput) {
  if (code !== 'Space') return false
  if (!targetTagName) return true

  return !FORM_CONTROL_TAGS.has(targetTagName.toUpperCase())
}
