/* eslint-disable @typescript-eslint/no-unused-vars */
import type { RagInputCard } from '@/api/rag'

import type { RagEvidence, RagMissionState, RagScanPhase, RagSourceCardType } from '../types'

const QUIZ_WRONG_ANSWER_MESSAGE = '다시 생각해 볼까요? AI는 무엇을 보고 대답해야 할까요?'

function createResetState(step: RagMissionState['step']): RagMissionState {
  return {
    step,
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
  }
}

export function createInitialRagMissionState(): RagMissionState {
  return createResetState('intro')
}

export function goToCardSelect(_state: RagMissionState): RagMissionState {
  return createResetState('card-select')
}

export function goToStoryOpening(
  state: RagMissionState,
  dialogIndex = 5,
): RagMissionState {
  return {
    ...state,
    step: 'story-opening',
    dialogIndex,
  }
}

export function goToSourceCardAdded(
  state: RagMissionState,
  selectedCard: RagSourceCardType,
): RagMissionState {
  return {
    ...state,
    step: 'source-card-added',
    selectedCard,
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
  }
}

export function selectRagSourceCard(
  state: RagMissionState,
  selectedCard: RagSourceCardType,
): RagMissionState {
  return {
    ...state,
    step: 'card-feedback',
    selectedCard,
    scanPhase: 'searching-db',
    dialogIndex: 0,
    showEvidence: false,
    quizAnswered: false,
    quizErrorMessage: '',
    candidateStatus: 'loading',
    candidateCards: [],
    candidateAnswer: '',
    candidateSelectedCard: null,
    answerStatus: selectedCard === 'resident' ? 'loading' : 'idle',
    answer: '',
    evidence: null,
    errorMessage: '',
  }
}

export function applyRagCandidateSearchSuccess(
  state: RagMissionState,
  result: {
    answer: string
    candidateCards: RagInputCard[]
    selectedCard: RagInputCard | null
  },
): RagMissionState {
  return {
    ...state,
    candidateStatus: 'success',
    candidateCards: result.candidateCards,
    candidateAnswer: result.answer,
    candidateSelectedCard: result.selectedCard,
  }
}

export function applyRagCandidateSearchError(state: RagMissionState): RagMissionState {
  return {
    ...state,
    candidateStatus: 'error',
    candidateCards: [],
    candidateAnswer: '',
    candidateSelectedCard: null,
  }
}

export function setRagScanPhase(
  state: RagMissionState,
  scanPhase: RagScanPhase,
): RagMissionState {
  return {
    ...state,
    scanPhase,
    dialogIndex: 0,
  }
}

export function advanceRagDialog(state: RagMissionState): RagMissionState {
  return {
    ...state,
    dialogIndex: state.dialogIndex + 1,
  }
}

export function applyRagAnswerSuccess(
  state: RagMissionState,
  result: { answer: string; evidence: RagEvidence },
): RagMissionState {
  return {
    ...state,
    step: state.step === 'card-feedback' ? 'card-feedback' : state.step,
    answerStatus: 'success',
    answer: result.answer,
    evidence: result.evidence,
    errorMessage: '',
  }
}

export function applyRagAnswerError(
  state: RagMissionState,
  errorMessage: string,
): RagMissionState {
  return {
    ...state,
    step: 'card-feedback',
    answerStatus: 'error',
    answer: '',
    evidence: null,
    errorMessage,
  }
}

export function retryRagAnswer(state: RagMissionState): RagMissionState {
  if (
    state.selectedCard !== 'resident' ||
    (state.answerStatus !== 'error' && state.candidateStatus !== 'error')
  ) {
    return state
  }

  return {
    ...state,
    step: 'card-feedback',
    scanPhase: 'searching-db',
    dialogIndex: 0,
    candidateStatus: 'loading',
    candidateCards: [],
    candidateAnswer: '',
    candidateSelectedCard: null,
    answerStatus: 'loading',
    answer: '',
    evidence: null,
    errorMessage: '',
  }
}

export function canEnterEvidence(state: RagMissionState): boolean {
  return (
    state.selectedCard === 'resident' &&
    state.scanPhase === 'done' &&
    state.answerStatus === 'success' &&
    state.evidence !== null
  )
}

export function goToEvidence(state: RagMissionState): RagMissionState {
  if (!canEnterEvidence(state)) return state

  return {
    ...state,
    step: 'evidence',
    dialogIndex: 0,
    showEvidence: false,
  }
}

export function revealRagEvidence(state: RagMissionState): RagMissionState {
  if (state.step !== 'evidence') return state

  return {
    ...state,
    showEvidence: true,
    dialogIndex: 0,
  }
}

export function goToReward(state: RagMissionState): RagMissionState {
  const canEnterRewardFromEvidence = state.step === 'evidence' && state.showEvidence
  const canEnterRewardFromResidentExplanation = state.step === 'card-feedback'
    && state.selectedCard === 'resident'
    && state.scanPhase === 'done'
    && state.dialogIndex === 2
    && state.answerStatus === 'success'
  const canEnterRewardFromInvalidCardResult = state.step === 'card-feedback'
    && (state.selectedCard === 'rumor' || state.selectedCard === 'empty')
    && state.scanPhase === 'done'
    && state.dialogIndex === 1

  if (
    !canEnterRewardFromEvidence
    && !canEnterRewardFromResidentExplanation
    && !canEnterRewardFromInvalidCardResult
  ) return state

  return {
    ...state,
    step: 'reward',
    dialogIndex: 0,
  }
}

export function goToQuiz(state: RagMissionState): RagMissionState {
  if (state.step !== 'reward') return state

  return {
    ...state,
    step: 'quiz',
    dialogIndex: 0,
    quizAnswered: false,
    quizErrorMessage: '',
  }
}

export function chooseRagQuizAnswer(
  state: RagMissionState,
  isCorrect: boolean,
): RagMissionState {
  if (state.step !== 'quiz') return state

  return {
    ...state,
    quizAnswered: isCorrect,
    quizErrorMessage: isCorrect ? '' : QUIZ_WRONG_ANSWER_MESSAGE,
    dialogIndex: isCorrect ? 0 : state.dialogIndex,
  }
}

export function goToDone(state: RagMissionState): RagMissionState {
  if (state.step !== 'quiz' || !state.quizAnswered) return state

  return {
    ...state,
    step: 'done',
    dialogIndex: 0,
  }
}

export function resetRagMissionSelection(_state: RagMissionState): RagMissionState {
  return createResetState('card-select')
}

export const confirmSelectedRagSourceCard = selectRagSourceCard
export const goToRegistrationComplete = goToReward
export const goToNextResidentStoryScene = (state: RagMissionState) => state
export const isResidentStoryComplete = () => true
