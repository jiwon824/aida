import { describe, expect, it } from 'vitest'

import { MOCK_RESIDENT_PROFILE } from './mockResidentProfile'
import {
  getRagResidentStorySceneText,
  RAG_RESIDENT_STORY_SCENES,
} from './ragResidentStoryScenes'

describe('ragResidentStoryScenes', () => {
  it('keeps the resident-card success scenes in script order', () => {
    expect(RAG_RESIDENT_STORY_SCENES.map((scene) => scene.id)).toEqual([
      'S224',
      'S225',
      'S226',
      'S227',
      'S228',
      'S229',
      'S230',
      'S231',
      'S232',
    ])
  })

  it('renders profile values in the AI confirmation scenes', () => {
    const nicknameScene = RAG_RESIDENT_STORY_SCENES.find((scene) => scene.id === 'S230')
    const detailScene = RAG_RESIDENT_STORY_SCENES.find((scene) => scene.id === 'S231')

    expect(nicknameScene).toBeDefined()
    expect(detailScene).toBeDefined()
    expect(getRagResidentStorySceneText(nicknameScene!, MOCK_RESIDENT_PROFILE)).toContain(
      MOCK_RESIDENT_PROFILE.nickname,
    )
    expect(getRagResidentStorySceneText(detailScene!, MOCK_RESIDENT_PROFILE)).toContain(
      MOCK_RESIDENT_PROFILE.favoriteColor,
    )
    expect(getRagResidentStorySceneText(detailScene!, MOCK_RESIDENT_PROFILE)).toContain(
      MOCK_RESIDENT_PROFILE.favoriteFood,
    )
  })

  it('marks the final player confirmation scene', () => {
    const finalScene = RAG_RESIDENT_STORY_SCENES.at(-1)

    expect(finalScene?.id).toBe('S232')
    expect(finalScene?.speaker).toBe('player')
    expect(finalScene?.ctaLabel).toBe('근거 확인하기')
  })

  it('groups the resident-card result into feedback, book writing, AI reading, and answer visuals', () => {
    expect(RAG_RESIDENT_STORY_SCENES.map((scene) => scene.visual)).toEqual([
      'card-feedback',
      'card-feedback',
      'write-to-book',
      'write-to-book',
      'ai-reading-book',
      'ai-reading-book',
      'ai-answer',
      'ai-answer',
      'ai-answer',
    ])
  })
})
