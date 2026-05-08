import { describe, expect, it } from 'vitest'

import type { StoryScene } from '../../types'
import {
  RAG_S210_TO_S212_TRANSITION_MS,
  getRagCappyTransitionTargetPlacement,
  isRagCappyTransitionActive,
  shouldStartRagCappyTransition,
} from './ragStoryTransition'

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

describe('ragStoryTransition', () => {
  it('starts the cappy transition only for the rag s210 to s212 flow', () => {
    expect(shouldStartRagCappyTransition('RAG', S210_SCENE)).toBe(true)
    expect(shouldStartRagCappyTransition('PET', S210_SCENE)).toBe(false)
    expect(
      shouldStartRagCappyTransition('RAG', { ...S210_SCENE, nextSceneId: 'rag-s212' }),
    ).toBe(false)
    expect(
      shouldStartRagCappyTransition('RAG', { ...S210_SCENE, sourceId: 'S209' }),
    ).toBe(false)
  })

  it('treats the overlay as active only while the transition is on s211 and targets s212', () => {
    expect(
      isRagCappyTransitionActive({
        active: true,
        transitionSceneId: 'rag-s211',
        targetSceneId: 'rag-s212',
      }),
    ).toBe(true)
    expect(
      isRagCappyTransitionActive({
        active: false,
        transitionSceneId: 'rag-s211',
        targetSceneId: 'rag-s212',
      }),
    ).toBe(false)
    expect(
      isRagCappyTransitionActive({
        active: true,
        transitionSceneId: 'rag-s210',
        targetSceneId: 'rag-s212',
      }),
    ).toBe(false)
  })

  it('reuses the existing s209 cappy placement as the transition target', () => {
    expect(getRagCappyTransitionTargetPlacement('desktop')).toMatchObject({
      id: 'cappy',
      spriteKey: 'cappy_delivery_idle',
      x: '46%',
      y: '18%',
      width: '14%',
    })
  })

  it('keeps the transition duration short enough to bridge the hidden-panel gap', () => {
    expect(RAG_S210_TO_S212_TRANSITION_MS).toBeGreaterThanOrEqual(600)
    expect(RAG_S210_TO_S212_TRANSITION_MS).toBeLessThanOrEqual(1800)
  })
})
