export type RagMissionStep =
  | 'intro'
  | 'card-select'
  | 'selection-feedback'
  | 'resident-story'
  | 'answer'
  | 'evidence'
  | 'registration-complete'

export type RagAnswerStatus = 'idle' | 'loading' | 'success' | 'error'

export type RagSourceCardType = 'resident' | 'rumor' | 'empty'

export type RagFeedbackType = Extract<RagSourceCardType, 'rumor' | 'empty'>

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
  feedbackType: RagFeedbackType | null
  residentStorySceneIndex: number
  answerStatus: RagAnswerStatus
  answer: string
  evidence: RagEvidence | null
  errorMessage: string
}
