import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import RagPage from './RagPage'
import { MOCK_RAG_MISSION_RESPONSE } from '../data/mockRagMissionResponse'
import type { UseRagMissionResult } from '../hooks/useRagMission'

const defaultMission: UseRagMissionResult = {
  state: {
    step: 'intro',
    selectedCard: null,
    scanPhase: 'idle',
    dialogIndex: 0,
    showEvidence: false,
    quizAnswered: false,
    quizErrorMessage: '',
    candidateStatus: 'idle',
    candidateCards: [],
    candidateAnswer: '',
    candidateSelectedCard: null,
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
  advanceDialog: vi.fn(),
  goNextResidentStoryScene: vi.fn(),
  goEvidence: vi.fn(),
  revealEvidence: vi.fn(),
  goReward: vi.fn(),
  goQuiz: vi.fn(),
  chooseQuizAnswer: vi.fn(),
  goDone: vi.fn(),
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

  it('renders the resident-card feedback step after selecting the resident card', () => {
    mission = {
      ...defaultMission,
      state: {
        ...defaultMission.state,
        step: 'card-feedback',
        selectedCard: 'resident',
        scanPhase: 'done',
        dialogIndex: 2,
        answerStatus: 'success',
        answer: MOCK_RAG_MISSION_RESPONSE.answer,
        evidence: MOCK_RAG_MISSION_RESPONSE.evidence,
      },
    }

    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/rag']}>
        <RagPage />
      </MemoryRouter>,
    )

    expect(html).toContain('rag-scan-panel type-resident phase-done')
    expect(html).toContain('AI 답변')
    expect(html).toContain(MOCK_RAG_MISSION_RESPONSE.answer)
    expect(html).toContain('다음')
  })
})
