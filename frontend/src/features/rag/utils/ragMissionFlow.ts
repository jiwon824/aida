import type { RagEvidence, RagMissionState, RagSourceCardType } from '../types'
import { getLastRagResidentStorySceneIndex } from '../data/ragResidentStoryScenes'

export function createInitialRagMissionState(): RagMissionState {
  return {
    step: 'intro',
    selectedCard: null,
    feedbackType: null,
    residentStorySceneIndex: 0,
    answerStatus: 'idle',
    answer: '',
    evidence: null,
    errorMessage: '',
  }
}

export function goToCardSelect(state: RagMissionState): RagMissionState {
  return {
    ...state,
    step: 'card-select',
    selectedCard: null,
    feedbackType: null,
    residentStorySceneIndex: 0,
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
    selectedCard,
    feedbackType: null,
    errorMessage: '',
  }
}

export function confirmSelectedRagSourceCard(state: RagMissionState): RagMissionState {
  switch (state.selectedCard) {
    case 'resident':
      return {
        ...state,
        step: 'resident-story',
        feedbackType: null,
        residentStorySceneIndex: 0,
        answerStatus: 'loading',
        answer: '',
        evidence: null,
        errorMessage: '',
      }
    case 'rumor':
    case 'empty':
      return {
        ...state,
        step: 'selection-feedback',
        feedbackType: state.selectedCard,
        answerStatus: 'idle',
        answer: '',
        evidence: null,
        errorMessage: '',
      }
    default:
      return state
  }
}

export function applyRagAnswerSuccess(
  state: RagMissionState,
  result: { answer: string; evidence: RagEvidence },
): RagMissionState {
  return {
    ...state,
    step: state.step === 'resident-story' ? 'resident-story' : 'answer',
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
    step: 'answer',
    answerStatus: 'error',
    answer: '',
    evidence: null,
    errorMessage,
  }
}

export function retryRagAnswer(state: RagMissionState): RagMissionState {
  if (state.selectedCard !== 'resident' || state.answerStatus !== 'error') {
    return state
  }

  return {
    ...state,
    step: 'answer',
    answerStatus: 'loading',
    answer: '',
    evidence: null,
    errorMessage: '',
  }
}

export function canEnterEvidence(state: RagMissionState): boolean {
  if (state.answerStatus !== 'success' || state.evidence === null) return false
  if (state.step === 'resident-story') return isResidentStoryComplete(state)
  return true
}

export function goToEvidence(state: RagMissionState): RagMissionState {
  if (!canEnterEvidence(state)) return state

  return {
    ...state,
    step: 'evidence',
  }
}

export function goToRegistrationComplete(state: RagMissionState): RagMissionState {
  if (state.step !== 'evidence') return state

  return {
    ...state,
    step: 'registration-complete',
  }
}

export function resetRagMissionSelection(state: RagMissionState): RagMissionState {
  return {
    ...state,
    step: 'card-select',
    selectedCard: null,
    feedbackType: null,
    residentStorySceneIndex: 0,
    answerStatus: 'idle',
    answer: '',
    evidence: null,
    errorMessage: '',
  }
}

export function goToNextResidentStoryScene(state: RagMissionState): RagMissionState {
  if (state.step !== 'resident-story') return state

  return {
    ...state,
    residentStorySceneIndex: Math.min(
      state.residentStorySceneIndex + 1,
      getLastRagResidentStorySceneIndex(),
    ),
  }
}

export function isResidentStoryComplete(state: RagMissionState): boolean {
  return (
    state.step === 'resident-story' &&
    state.residentStorySceneIndex >= getLastRagResidentStorySceneIndex()
  )
}
