import { describe, expect, it } from 'vitest'

import { shouldAdvanceStoryFromKeyboard } from './storyAdvanceInput'

describe('shouldAdvanceStoryFromKeyboard', () => {
  it('advances when space is pressed outside form controls', () => {
    expect(shouldAdvanceStoryFromKeyboard({ code: 'Space', targetTagName: 'DIV' })).toBe(true)
  })

  it('does not advance for non-space keys', () => {
    expect(shouldAdvanceStoryFromKeyboard({ code: 'Enter', targetTagName: 'DIV' })).toBe(false)
  })

  it('does not advance while typing in form controls', () => {
    expect(shouldAdvanceStoryFromKeyboard({ code: 'Space', targetTagName: 'INPUT' })).toBe(false)
    expect(shouldAdvanceStoryFromKeyboard({ code: 'Space', targetTagName: 'TEXTAREA' })).toBe(false)
    expect(shouldAdvanceStoryFromKeyboard({ code: 'Space', targetTagName: 'BUTTON' })).toBe(false)
  })
})
