import { describe, expect, it } from 'vitest'

import {
  ENDING_STORY_SCENES,
  getEndingStoryTransitionEffect,
  getEndingStoryScene,
  getInitialEndingStoryScene,
  getNextEndingStorySceneId,
  getPreviousEndingStorySceneId,
  shouldAnimateEndingStoryTransition,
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

  it('limits ending transition animation to selected recap cuts', () => {
    expect(getEndingStoryTransitionEffect('ending-s260', 'ending-s261')).toBe('nami-zoom')
    expect(getEndingStoryTransitionEffect('ending-s262', 'ending-s263')).toBe('recap')
    expect(getEndingStoryTransitionEffect('ending-s265', 'ending-s266')).toBe('recap')
    expect(getEndingStoryTransitionEffect('ending-s268', 'ending-s269')).toBe('recap')
    expect(getEndingStoryTransitionEffect('ending-s263', 'ending-s264')).toBeNull()

    expect(shouldAnimateEndingStoryTransition('ending-s260', 'ending-s261')).toBe(true)
    expect(shouldAnimateEndingStoryTransition('ending-s262', 'ending-s263')).toBe(true)
    expect(shouldAnimateEndingStoryTransition('ending-s265', 'ending-s266')).toBe(true)
    expect(shouldAnimateEndingStoryTransition('ending-s268', 'ending-s269')).toBe(true)

    expect(shouldAnimateEndingStoryTransition('ending-s263', 'ending-s264')).toBe(false)
    expect(shouldAnimateEndingStoryTransition('ending-s276', 'ending-s277')).toBe(false)
  })
})
