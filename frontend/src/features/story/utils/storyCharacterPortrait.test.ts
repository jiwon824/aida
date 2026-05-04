import { describe, expect, it } from 'vitest'

import { resolveStoryCharacterPortrait } from './storyCharacterPortrait'

describe('resolveStoryCharacterPortrait', () => {
  it('returns sprite portraits for story characters with assets', () => {
    expect(resolveStoryCharacterPortrait('아이')).toContain('ai-idle')
    expect(resolveStoryCharacterPortrait('카피')).toContain('cappy-idle')
  })

  it('keeps unknown or narration-only speakers on the text fallback', () => {
    expect(resolveStoryCharacterPortrait('내레이션')).toBeUndefined()
    expect(resolveStoryCharacterPortrait('처음 보는 주민')).toBeUndefined()
  })
})
