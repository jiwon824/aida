import { request } from '@/api/client'

export type RagAnswerMode = 'WITHOUT_USER_CARD' | 'WITH_USER_CARD'

export type RagInputCardItem = {
  key: string
  label: string
  value: string
}

export type RagInputCard = {
  cardId: string
  cardType: string
  ownerType: string
  ownerName: string
  title: string
  rawText: string
  items: RagInputCardItem[]
}

export type RagRetrievedSource = {
  cardId: string
  key: string
  label: string
  value: string
}

export type RagUserCardResponse = {
  exists: boolean
  card: RagInputCard | null
}

export type SaveRagUserCardPayload = {
  favoriteColor: string
  favoriteFood: string
  yesterdayFood?: string
}

export type SaveRagUserCardResponse = {
  card: RagInputCard
}

export type GenerateRagAnswerPayload = {
  question: string
  answerMode: RagAnswerMode
}

export type GenerateRagAnswerResponse = {
  answerMode: RagAnswerMode
  answer: string
  candidateCards: RagInputCard[]
  selectedCard: RagInputCard
  retrievedSources: RagRetrievedSource[]
  usedUserCard: boolean
  selectableTexts: string[]
}

export function fetchRagUserCard(): Promise<RagUserCardResponse> {
  return request<RagUserCardResponse>('/rag/user-card', {
    method: 'GET',
  })
}

export function saveRagUserCard(
  payload: SaveRagUserCardPayload,
): Promise<SaveRagUserCardResponse> {
  return request<SaveRagUserCardResponse>('/rag/user-card', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function generateRagAnswer(
  payload: GenerateRagAnswerPayload,
): Promise<GenerateRagAnswerResponse> {
  return request<GenerateRagAnswerResponse>('/rag/answer', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}
