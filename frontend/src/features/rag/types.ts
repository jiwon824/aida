import type { RagInputCard } from '@/api/rag'

export type RagMissionStep =
  | 'intro'
  | 'story-opening'
  | 'card-select'
  | 'source-card-added'
  | 'card-feedback'
  | 'evidence'
  | 'reward'
  | 'quiz'
  | 'done'

export type RagAnswerStatus = 'idle' | 'loading' | 'success' | 'error'

export type RagCandidateStatus = 'idle' | 'loading' | 'success' | 'error'

export type RagSourceCardType = 'resident' | 'rumor' | 'empty'

export type RagFeedbackType = Extract<RagSourceCardType, 'rumor' | 'empty'>

export type RagScanPhase = 'idle' | 'searching-db' | 'scanning-card' | 'done'

export type RagResidentStorySceneId =
  | 'S224'
  | 'S225'
  | 'S226'
  | 'S227'
  | 'S228'
  | 'S229'
  | 'S230'
  | 'S231'
  | 'S232'

export type RagEvidenceFieldKey = 'nickname' | 'favoriteColor' | 'favoriteFood'

export type RagEvidenceField = {
  key: RagEvidenceFieldKey
  label: string
  value: string
  highlighted: boolean
}

export type RagEvidence = {
  sourceId: 'resident-card'
  title: string
  fields: RagEvidenceField[]
}

export type RagResidentProfile = {
  nickname: string
  favoriteColor: string
  favoriteFood: string
}

export type RagMissionState = {
  step: RagMissionStep
  selectedCard: RagSourceCardType | null
  scanPhase: RagScanPhase
  dialogIndex: number
  showEvidence: boolean
  quizAnswered: boolean
  quizErrorMessage: string
  candidateStatus: RagCandidateStatus
  candidateCards: RagInputCard[]
  candidateAnswer: string
  candidateSelectedCard: RagInputCard | null
  answerStatus: RagAnswerStatus
  answer: string
  evidence: RagEvidence | null
  errorMessage: string
}
