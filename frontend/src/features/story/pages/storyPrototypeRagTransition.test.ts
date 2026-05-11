import { describe, expect, it } from 'vitest'

import type { StoryScene } from '../types'
import {
  getStoryPrototypeAdvanceLabel,
  getNextStoryPrototypeState,
  getStoryPrototypeKeyboardAdvanceState,
  isDirectRagExperienceEntryScene,
} from './storyPrototypeRagTransition'

const S210_SCENE: StoryScene = {
  id: 'rag-s210',
  sourceId: 'S210',
  chapter: 'Ch.03',
  kind: 'dialogue',
  title: 's210',
  speaker: 'cappy',
  body: 'body',
  nextSceneId: 'rag-s211',
}

describe('storyPrototypeRagTransition', () => {
  it('starts the rag cappy transition instead of advancing immediately from s210', () => {
    expect(
      getNextStoryPrototypeState({
        scenarioCode: 'RAG',
        scene: S210_SCENE,
        isTransitioningRagCappy: false,
      }),
    ).toEqual({
      type: 'start-rag-cappy-transition',
      transitionSceneId: 'rag-s211',
      targetSceneId: 'rag-s212',
    })
  })

  it('locks repeated advance input while the rag cappy transition is active', () => {
    expect(
      getNextStoryPrototypeState({
        scenarioCode: 'RAG',
        scene: S210_SCENE,
        isTransitioningRagCappy: true,
      }),
    ).toEqual({ type: 'ignore' })
  })

  it('keeps keyboard advance disabled during the rag cappy transition', () => {
    expect(
      getStoryPrototypeKeyboardAdvanceState({
        scenarioCode: 'RAG',
        scene: S210_SCENE,
        canAdvanceDialogue: true,
        isTransitioningRagCappy: true,
      }),
    ).toBe('locked')
  })

  it('keeps keyboard advance enabled on a final MNIST dialogue so space can open the next story', () => {
    expect(
      getStoryPrototypeKeyboardAdvanceState({
        scenarioCode: 'MNIST',
        scene: {
          id: 'mnist-s190-next',
          sourceId: 'S190',
          chapter: 'Ch.02',
          kind: 'dialogue',
          title: 'next story',
          speaker: '아이',
          body: '이제 마을사무소만 남았네. 슬슬 가볼까?',
        },
        canAdvanceDialogue: true,
        isTransitioningRagCappy: false,
      }),
    ).toBe('enabled')
  })

  it('keeps non-transition rag dialogue on the normal next-scene path', () => {
    expect(
      getNextStoryPrototypeState({
        scenarioCode: 'RAG',
        scene: {
          ...S210_SCENE,
          id: 'rag-s212',
          sourceId: 'S212',
          nextSceneId: 'rag-s213',
        },
        isTransitioningRagCappy: false,
      }),
    ).toEqual({
      type: 'advance-to-next-scene',
      targetSceneId: 'rag-s213',
    })
  })

  it('labels final MNIST authenticated action as next because RAG remains', () => {
    expect(
      getStoryPrototypeAdvanceLabel({
        entryMode: 'authenticated',
        scenarioCode: 'MNIST',
        scene: {
          id: 'mnist-s190-next',
          sourceId: 'S190',
          chapter: 'Ch.02',
          kind: 'dialogue',
          title: 'next story',
          speaker: '아이',
          body: '이제 마을사무소만 남았네. 슬슬 가볼까?',
        },
      }),
    ).toBe('다음')
  })

  it('labels the final onboarding action as moving to town', () => {
    expect(
      getStoryPrototypeAdvanceLabel({
        entryMode: 'onboarding',
        scenarioCode: 'RAG',
        scene: {
          id: 'onboarding-final',
          sourceId: 'S999',
          chapter: 'Ch.00',
          kind: 'dialogue',
          title: 'final',
          speaker: 'ai',
          body: 'body',
        },
      }),
    ).toBe('마을로 이동하기')
  })

  it('treats rag-s218 as the direct rag experience entry scene', () => {
    expect(
      isDirectRagExperienceEntryScene({
        scenarioCode: 'RAG',
        scene: {
          id: 'rag-s218',
          sourceId: 'S218',
          chapter: 'Ch.03',
          kind: 'dialogue',
          title: 'entry',
          speaker: '아이',
          body: '이제 어떤 자료를 AI에게 보여줘야 할지 네가 골라보자.',
        },
      }),
    ).toBe(true)
  })
})
