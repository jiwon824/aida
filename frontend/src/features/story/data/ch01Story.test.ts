import { describe, expect, it } from 'vitest'

import { CH01_SCENES, getInitialStoryScene, getNextSceneId } from './ch01Story'

describe('ch01Story', () => {
  it('starts CH01 with an intro scene and reaches a mission scene', () => {
    expect(getInitialStoryScene().id).toBe('ch01-intro')
    expect(CH01_SCENES.some((scene) => scene.kind === 'mission')).toBe(true)
  })

  it('branches from the choice scene to two inspectable outcomes', () => {
    const choiceScene = CH01_SCENES.find((scene) => scene.kind === 'choice')

    expect(choiceScene?.choices.map((choice) => choice.nextSceneId)).toEqual([
      'ch01-biased-result',
      'ch01-balanced-result',
    ])
  })

  it('returns the linear next scene when no choice is selected', () => {
    expect(getNextSceneId('ch01-intro')).toBe('ch01-dataset')
    expect(getNextSceneId('ch01-wrap')).toBeNull()
  })
})
