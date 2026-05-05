import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import RagPage from './RagPage'
import type { UseRagMissionResult } from '../hooks/useRagMission'

const defaultMission: UseRagMissionResult = {
  state: {
    step: 'intro',
    selectedCard: null,
    feedbackType: null,
    residentStorySceneIndex: 0,
    answerStatus: 'idle',
    answer: '',
    evidence: null,
    errorMessage: '',
  },
  goIntroNext: vi.fn(),
  selectCard: vi.fn(),
  confirmSelectedCard: vi.fn(),
  selectResidentCardAndAsk: vi.fn(),
  retryAsk: vi.fn(),
  goNextResidentStoryScene: vi.fn(),
  goEvidence: vi.fn(),
  goRegistrationComplete: vi.fn(),
  resetSelection: vi.fn(),
}

let mission: UseRagMissionResult = defaultMission

vi.mock('../hooks/useRagMission', () => ({
  useRagMission: () => mission,
}))

describe('RagPage', () => {
  beforeEach(() => {
    mission = {
      ...defaultMission,
      state: { ...defaultMission.state },
    }
  })

  it('renders the initial RAG mission intro screen on the /rag route', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/rag?fromStory=1']}>
        <RagPage />
      </MemoryRouter>
    )

    expect(html).toContain('rag-mission-frame')
    expect(html).toContain('story-page')
    expect(html).toContain('story-scene-frame')
    expect(html).toContain('rag-mission-background-image')
    expect(html).toContain('rag-intro-wireframe')
    expect(html).not.toContain('rag-page-story-bridge')
    expect(html).not.toContain('/rag/train')
    expect(html).not.toContain('data-character="user"')
  })

  it('renders the resident-card story step after selecting the resident card', () => {
    mission = {
      ...defaultMission,
      state: {
        ...defaultMission.state,
        step: 'resident-story',
        selectedCard: 'resident',
        answerStatus: 'success',
      },
    }

    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/rag']}>
        <RagPage />
      </MemoryRouter>,
    )

    expect(html).toContain('rag-resident-story-board')
    expect(html).toContain('rag-resident-story-registration-scene')
    expect(html).toContain('rag-resident-story-book')
    expect(html).toContain('rag-resident-story-card-item')
    expect(html).toContain('rag-resident-story-hoho-writing')
    expect(html).not.toContain('근거/자료')
  })
})
