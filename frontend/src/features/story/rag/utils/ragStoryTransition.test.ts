import { describe, expect, it } from 'vitest'

import type { StoryScene } from '../../types'
import {
  RAG_S208_TO_S209_TRANSITION_MS,
  getRagCappyTransitionTargetPlacement,
  isRagCappyTransitionActive,
  shouldStartRagCappyTransition,
} from './ragStoryTransition'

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

describe('ragStoryTransition', () => {
  it('starts the cappy transition only for the rag s208 to s209 advance', () => {
    expect(shouldStartRagCappyTransition('RAG', S208_SCENE)).toBe(true)
    expect(shouldStartRagCappyTransition('PET', S208_SCENE)).toBe(false)
    expect(
      shouldStartRagCappyTransition('RAG', { ...S208_SCENE, nextSceneId: 'rag-s210' }),
    ).toBe(false)
    expect(
      shouldStartRagCappyTransition('RAG', { ...S208_SCENE, sourceId: 'S207' }),
    ).toBe(false)
  })

  it('treats the overlay as active only while the transition targets s209', () => {
    expect(isRagCappyTransitionActive({ active: true, targetSceneId: 'rag-s209' })).toBe(true)
    expect(isRagCappyTransitionActive({ active: false, targetSceneId: 'rag-s209' })).toBe(false)
    expect(isRagCappyTransitionActive({ active: true, targetSceneId: 'rag-s210' })).toBe(false)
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
    expect(RAG_S208_TO_S209_TRANSITION_MS).toBeGreaterThanOrEqual(600)
    expect(RAG_S208_TO_S209_TRANSITION_MS).toBeLessThanOrEqual(1800)
  })
})
