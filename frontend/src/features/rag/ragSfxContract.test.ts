import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

import { SFX_PATHS } from '../story/shared/hooks/useSFX'

function readSource(relativePath: string) {
  return readFileSync(resolve(__dirname, relativePath), 'utf8')
}

const RAG_SFX_KEYS = [
  'card_attach',
  'card_slide',
  'cappy_running',
  'click',
  'paper_attach',
  'pop_wrong',
  'robot',
  'robot_blink',
  'success',
] as const

describe('RAG SFX contract', () => {
  it('points RAG shared SFX keys at existing audio assets', () => {
    const missingAssets = RAG_SFX_KEYS.filter((key) => {
      const assetPath = SFX_PATHS[key].replace(/^\//, '')
      return !existsSync(resolve(__dirname, '../../../public', assetPath))
    })

    expect(missingAssets).toEqual([])
  })

  it('uses shared SFX for the RAG intro start action', () => {
    const source = readSource('components/RagIntroScreen.tsx')

    expect(source).toContain("import { useSFX } from '@/features/story/shared/hooks/useSFX'")
    expect(source).toContain("playSFX('click', false, 0.5)")
    expect(source).toContain('onClick={startMission}')
  })

  it('uses the shared click SFX when RAG dialogue panels advance', () => {
    const panelSource = readSource('components/RagCharacterDialoguePanel.tsx')
    const storyOpeningSource = readSource('components/RagStoryOpeningCloneScreen.tsx')

    expect(panelSource).toContain("import { useSFX } from '@/features/story/shared/hooks/useSFX'")
    expect(panelSource).toContain("playSFX('click', false, 0.5)")
    expect(panelSource).toContain('onAdvance={handleAdvance}')
    expect(storyOpeningSource).toContain("playSFX('click', false, 0.5)")
    expect(storyOpeningSource).toContain('onAdvance={advanceDialogue}')
  })

  it('uses shared SFX for RAG card selection interactions', () => {
    const source = readSource('components/RagCardSelectScreen.tsx')

    expect(source).toContain("import { useSFX } from '@/features/story/shared/hooks/useSFX'")
    expect(source).toContain("playSFX('card_slide', false, 0.55)")
    expect(source).toContain("playSFX('card_slide', false, 0.65)")
    expect(source).toContain("playSFX('card_attach', false, 0.7)")
  })

  it('uses shared SFX for RAG card send and evidence reveal interactions', () => {
    const cardAddedSource = readSource('components/RagResidentCardAddedScreen.tsx')
    const evidenceSource = readSource('components/RagEvidenceScreen.tsx')

    expect(cardAddedSource).toContain("playSFX('card_slide', false, 0.7)")
    expect(cardAddedSource).toContain("playSFX('card_attach', false, 0.7)")
    expect(evidenceSource).toContain("playSFX('paper_attach', false, 0.65)")
    expect(evidenceSource).toContain("playSFX('click', false, 0.5)")
  })

  it('uses shared SFX for RAG scan, result, and quiz feedback', () => {
    const pageSource = readSource('pages/RagPage.tsx')
    const feedbackSource = readSource('components/RagCardFeedbackScreen.tsx')
    const quizSource = readSource('components/RagQuizScreen.tsx')

    expect(feedbackSource).toContain("import { useSFX } from '@/features/story/shared/hooks/useSFX'")
    expect(feedbackSource).toContain("playSFX('click', false, 0.5)")
    expect(feedbackSource).toContain("playSFX('paper_attach', false, 0.65)")
    expect(pageSource).toContain("playSFX('robot', false, 0.45)")
    expect(pageSource).toContain("playSFX('robot_blink', false, 0.55)")
    expect(pageSource).toContain("playSFX('success', false, 0.55)")
    expect(pageSource).toContain("playSFX('pop_wrong', false, 0.45)")
    expect(quizSource).toContain("playSFX(isCorrect ? 'success' : 'pop_wrong', false, isCorrect ? 0.65 : 0.45)")
  })
})
