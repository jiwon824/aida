import { describe, expect, it } from 'vitest'
import { createElement } from 'react'

import {
  RAG_STORY_SCENES,
  getInitialRagStoryScene,
  getNextRagStorySceneId,
  isOfficeAiHoldingBookScene,
  getPreviousRagStorySceneId,
  getRagStoryScene,
} from './ragStory'

describe('ragStory', () => {
  it('keeps only the non-interactive Ch.03 scenes in runtime data', () => {
    expect(RAG_STORY_SCENES[0]?.sourceId).toBe('S191')
    expect(RAG_STORY_SCENES.some((scene) => scene.sourceId === 'S220')).toBe(false)
    expect(RAG_STORY_SCENES.some((scene) => scene.sourceId === 'S244')).toBe(false)
    expect(RAG_STORY_SCENES.at(-1)?.sourceId).toBe('S259')
  })

  it('starts the intro phase from the first office arrival scene', () => {
    expect(getInitialRagStoryScene().id).toBe('rag-s191')
  })

  it('starts the complete phase after the gameplay handoff', () => {
    expect(getInitialRagStoryScene('complete').id).toBe('rag-s245')
  })

  it('links the intro scenes to the rag page handoff and the ending scenes to the wrap-up', () => {
    expect(getNextRagStorySceneId('rag-s219')).toBe('rag-handoff')
    expect(getNextRagStorySceneId('rag-s259')).toBeNull()
    expect(getPreviousRagStorySceneId('rag-s245')).toBeNull()
  })

  it('falls back to the intro opening for unknown ids', () => {
    expect(getRagStoryScene('missing').id).toBe('rag-s191')
  })

  it('marks only the sourceId range from S197 through S205 for the office AI book animation', () => {
    expect(isOfficeAiHoldingBookScene('S196')).toBe(false)
    expect(isOfficeAiHoldingBookScene('S197')).toBe(true)
    expect(isOfficeAiHoldingBookScene('S201')).toBe(true)
    expect(isOfficeAiHoldingBookScene('S205')).toBe(true)
    expect(isOfficeAiHoldingBookScene('S206')).toBe(false)
    expect(isOfficeAiHoldingBookScene(undefined)).toBe(false)
  })

  it('keeps hoho startle animation through S205 in the office guess sequence', async () => {
    const { default: RagStoryVisual } = await import('../rag/components/RagStoryVisual')
    const { renderToStaticMarkup } = await import('react-dom/server')

    const startledHtml = renderToStaticMarkup(
      createElement(RagStoryVisual, { scene: getRagStoryScene('rag-s205') }),
    )
    const calmHtml = renderToStaticMarkup(
      createElement(RagStoryVisual, { scene: getRagStoryScene('rag-s206') }),
    )

    expect(startledHtml).toContain('hoho_startle')
    expect(calmHtml).not.toContain('hoho_startle')
  })
})
