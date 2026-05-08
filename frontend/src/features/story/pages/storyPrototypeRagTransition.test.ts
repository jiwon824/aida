import { describe, expect, it } from 'vitest'

import type { StoryScene } from '../types'
import {
  getNextStoryPrototypeState,
  getStoryPrototypeKeyboardAdvanceState,
} from './storyPrototypeRagTransition'

const S208_SCENE: StoryScene = {
  id: 'rag-s208',
  sourceId: 'S208',
  chapter: 'Ch.03',
  kind: 'dialogue',
  title: 's208',
  speaker: 'guide',
  body: 'body',
  nextSceneId: 'rag-s209',
}

describe('storyPrototypeRagTransition', () => {
  it('starts the rag cappy transition instead of advancing immediately from s208', () => {
    expect(
      getNextStoryPrototypeState({
        scenarioCode: 'RAG',
        scene: S208_SCENE,
        isTransitioningRagCappy: false,
      }),
    ).toEqual({
      type: 'start-rag-cappy-transition',
      targetSceneId: 'rag-s209',
    })
  })

  it('locks repeated advance input while the rag cappy transition is active', () => {
    expect(
      getNextStoryPrototypeState({
        scenarioCode: 'RAG',
        scene: S208_SCENE,
        isTransitioningRagCappy: true,
      }),
    ).toEqual({ type: 'ignore' })
  })

  it('keeps keyboard advance disabled during the rag cappy transition', () => {
    expect(
      getStoryPrototypeKeyboardAdvanceState({
        scenarioCode: 'RAG',
        scene: S208_SCENE,
        canAdvanceDialogue: true,
        isTransitioningRagCappy: true,
      }),
    ).toBe('locked')
  })

  it('keeps non-transition rag dialogue on the normal next-scene path', () => {
    expect(
      getNextStoryPrototypeState({
        scenarioCode: 'RAG',
        scene: {
          ...S208_SCENE,
          id: 'rag-s210',
          sourceId: 'S210',
          nextSceneId: 'rag-s211',
        },
        isTransitioningRagCappy: false,
      }),
    ).toEqual({
      type: 'advance-to-next-scene',
      targetSceneId: 'rag-s211',
    })
  })
})
