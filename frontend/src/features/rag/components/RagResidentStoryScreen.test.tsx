import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { MOCK_RESIDENT_PROFILE } from '../data/mockResidentProfile'
import { RAG_RESIDENT_STORY_SCENES } from '../data/ragResidentStoryScenes'
import RagResidentStoryScreen from './RagResidentStoryScreen'

describe('RagResidentStoryScreen', () => {
  it('renders the current resident-card story dialogue and next action', () => {
    const html = renderToStaticMarkup(
      <RagResidentStoryScreen
        scene={RAG_RESIDENT_STORY_SCENES[0]}
        profile={MOCK_RESIDENT_PROFILE}
        isAnswerReady
        onNext={vi.fn()}
        onGoEvidence={vi.fn()}
      />,
    )

    expect(html).toContain('rag-resident-story-board')
    expect(html).toContain('rag-resident-story-registration-scene')
    expect(html).toContain('rag-resident-story-book')
    expect(html).toContain('rag-resident-story-card-item')
    expect(html).toContain('rag-resident-story-hoho-writing')
    expect(html).toContain('story-character-dialogue right')
    expect(html).toContain('temp_user')
    expect(html).not.toContain('data-character="player"')
    expect(html).not.toContain('data-character="office-ai"')
    expect(html).not.toContain(MOCK_RESIDENT_PROFILE.nickname)
    expect(html).not.toContain('rag-resident-story-controls')
    expect(html).not.toContain('rag-resident-story-evidence-button')
  })

  it('renders profile values in AI confirmation scenes', () => {
    const html = renderToStaticMarkup(
      <RagResidentStoryScreen
        scene={RAG_RESIDENT_STORY_SCENES[7]}
        profile={MOCK_RESIDENT_PROFILE}
        isAnswerReady
        onNext={vi.fn()}
        onGoEvidence={vi.fn()}
      />,
    )

    expect(html).toContain('rag-resident-story-registration-scene')
    expect(html).toContain('사무소 AI')
  })

  it('uses the evidence action on the final player confirmation scene', () => {
    const html = renderToStaticMarkup(
      <RagResidentStoryScreen
        scene={RAG_RESIDENT_STORY_SCENES[8]}
        profile={MOCK_RESIDENT_PROFILE}
        isAnswerReady
        onNext={vi.fn()}
        onGoEvidence={vi.fn()}
      />,
    )

    expect(html).toContain('맞아!')
    expect(html).toContain('근거 확인하기')
  })
})
