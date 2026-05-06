import type { RagFeedbackType } from '../types'

export type RagFeedbackMessage = {
  title: string
  description: string
}

export const RAG_FEEDBACK_MESSAGES: Record<RagFeedbackType, RagFeedbackMessage> = {
  rumor: {
    title: '소문은 근거가 아니야',
    description: '확인되지 않은 자료를 넣으면 AI가 틀린 답을 만들 수 있어.',
  },
  empty: {
    title: '자료가 비어 있어',
    description: '자료에 정보가 없으면 AI는 정확히 답할 수 없어.',
  },
}

export function getRagFeedbackMessage(feedbackType: RagFeedbackType): RagFeedbackMessage {
  return RAG_FEEDBACK_MESSAGES[feedbackType]
}
