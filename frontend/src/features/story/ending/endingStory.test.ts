import { describe, expect, it } from 'vitest'

import {
  ENDING_STORY_SCENES,
  getEndingStoryScene,
  getInitialEndingStoryScene,
  getNextEndingStorySceneId,
  getPreviousEndingStorySceneId,
} from './endingStory'

describe('endingStory', () => {
  it('uses the final script range as the ending story scope', () => {
    expect(ENDING_STORY_SCENES).toHaveLength(18)
    expect(getInitialEndingStoryScene().sourceId).toBe('S260')
    expect(ENDING_STORY_SCENES.at(-1)?.sourceId).toBe('S277')
  })

  it('links the ending scenes linearly', () => {
    expect(getNextEndingStorySceneId('ending-s260')).toBe('ending-s261')
    expect(getNextEndingStorySceneId('ending-s276')).toBe('ending-s277')
    expect(getNextEndingStorySceneId('ending-s277')).toBeNull()
    expect(getPreviousEndingStorySceneId('ending-s261')).toBe('ending-s260')
    expect(getPreviousEndingStorySceneId('ending-s260')).toBeNull()
  })

  it('assigns speaking character metadata to dialogue scenes', () => {
    const dialogueScenes = ENDING_STORY_SCENES.filter((scene) => scene.kind === 'dialogue')

    expect(dialogueScenes).not.toHaveLength(0)
    expect(dialogueScenes.every((scene) => scene.characters?.some((character) => character.speaking))).toBe(true)
  })

  it('throws for unknown ending scenes', () => {
    expect(() => getEndingStoryScene('missing')).toThrow('Unknown ending story scene')
  })
})
