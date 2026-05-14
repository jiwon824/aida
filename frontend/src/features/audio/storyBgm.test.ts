import { describe, expect, it } from 'vitest'

import { getStoryBgmKey } from './storyBgm'

describe('storyBgm', () => {
  it('resolves bgm from story scenario code', () => {
    expect(getStoryBgmKey('MNIST')).toBe('mnist')
    expect(getStoryBgmKey('RAG')).toBe('rag')
  })

  it('does not start bgm for PET in StoryPrototypePage because pet routes own it', () => {
    expect(getStoryBgmKey('PET')).toBeNull()
  })
})
