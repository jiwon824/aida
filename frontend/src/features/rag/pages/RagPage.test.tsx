import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { MOCK_RAG_MISSION_RESPONSE } from '../data/mockRagMissionResponse'
import type { UseRagMissionResult } from '../hooks/useRagMission'
import RagPage, {
  getRagDoneDestination,
  getRagStoryOpeningCompleteDestination,
  isInvalidCardRewardReturnState,
  isInvalidCardResultRewardBridgeState,
  isResidentAnswerDebugBridgeState,
  isResidentEvidenceExplainState,
  isResidentRewardStoryBridgeState,
} from './RagPage'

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
  previewSourceCard: vi.fn(),
  selectResidentCardAndAsk: vi.fn(),
  confirmSourceCardAdded: vi.fn(),
  retryAsk: vi.fn(),
  advanceDialog: vi.fn(),
  goNextResidentStoryScene: vi.fn(),
  goStoryOpening: vi.fn(),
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

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: {
      selectedCharacter: {
        characterId: 1,
      },
    },
  }),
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
      </MemoryRouter>,
    )

    expect(html).toContain('rag-mission-frame')
    expect(html).toContain('story-page')
    expect(html).toContain('rag-mission-background-image')
    expect(html).toContain('rag-intro-wireframe')
    expect(html).toContain('자료 카드 미니게임')
    expect(html).not.toContain('/rag/train')
  })

  it('renders the resident-card feedback step after selecting the resident card', () => {
    mission = {
      ...defaultMission,
      state: {
        ...defaultMission.state,
        step: 'card-feedback',
        selectedCard: 'resident',
        scanPhase: 'done',
        dialogIndex: 1,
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

    expect(html).toContain('rag-answer-bubble-panel')
    expect(html).toContain(MOCK_RAG_MISSION_RESPONSE.answer)
    expect(html).toContain('근거 보기')
  })

  it('identifies the normal /rag resident answer step before the debug rag-a-6 bridge', () => {
    expect(isResidentAnswerDebugBridgeState({
      ...defaultMission.state,
      step: 'card-feedback',
      selectedCard: 'resident',
      scanPhase: 'done',
      dialogIndex: 1,
      answerStatus: 'success',
    })).toBe(true)
  })

  it('identifies the normal /rag resident evidence explanation step before reward', () => {
    expect(isResidentEvidenceExplainState({
      ...defaultMission.state,
      step: 'card-feedback',
      selectedCard: 'resident',
      scanPhase: 'done',
      dialogIndex: 2,
      answerStatus: 'success',
    })).toBe(true)
  })

  it('identifies the normal /rag resident reward step before the story bridge', () => {
    expect(isResidentRewardStoryBridgeState({
      ...defaultMission.state,
      step: 'reward',
      selectedCard: 'resident',
      scanPhase: 'done',
      answerStatus: 'success',
    })).toBe(true)
  })

  it('identifies rumor and empty result steps before reward', () => {
    expect(isInvalidCardResultRewardBridgeState({
      ...defaultMission.state,
      step: 'card-feedback',
      selectedCard: 'rumor',
      scanPhase: 'done',
      dialogIndex: 1,
    })).toBe(true)

    expect(isInvalidCardResultRewardBridgeState({
      ...defaultMission.state,
      step: 'card-feedback',
      selectedCard: 'empty',
      scanPhase: 'done',
      dialogIndex: 1,
    })).toBe(true)
  })

  it('identifies rumor and empty reward steps before returning to card select', () => {
    expect(isInvalidCardRewardReturnState({
      ...defaultMission.state,
      step: 'reward',
      selectedCard: 'rumor',
      scanPhase: 'done',
    })).toBe(true)

    expect(isInvalidCardRewardReturnState({
      ...defaultMission.state,
      step: 'reward',
      selectedCard: 'empty',
      scanPhase: 'done',
    })).toBe(true)

    expect(isInvalidCardRewardReturnState({
      ...defaultMission.state,
      step: 'reward',
      selectedCard: 'resident',
      scanPhase: 'done',
      answerStatus: 'success',
    })).toBe(false)
  })

  it('returns home after completing /rag when the user entered from home', () => {
    expect(getRagDoneDestination(new URLSearchParams('returnTo=home'))).toBe('/home')
    expect(getRagStoryOpeningCompleteDestination(new URLSearchParams('returnTo=home'))).toBe('/home')
  })

  it('keeps the story completion destinations when the user entered from story', () => {
    expect(getRagDoneDestination(new URLSearchParams('fromStory=1'))).toBe('/story/rag/complete')
    expect(getRagStoryOpeningCompleteDestination(new URLSearchParams('fromStory=1'))).toBe('/story/ending')
  })
})
