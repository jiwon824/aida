import { request } from '@/api/client'

export type PetSessionStartData = {
  sessionId: string
  issuedAt: string
  expiresAt: string
  displayOrder: Record<string, number[]>
  fixedTestSetId?: string
  fixedTestSetToken?: string
}

export type PetLabel = 'CAT' | 'DOG'

export type RoundName = 'round1' | 'round2'
export type TestRoundName = 'round1_test' | 'round2_test'

export type RoundEmbeddingLabeledItem = {
  displayImageId: number
  label: PetLabel
}

export type RoundEmbeddingSample = {
  sourceImageId: number
  displayImageId: number
  pairKey: string
  label: PetLabel
  augmentType: 'none' | 'flip_lr' | 'rotate_p15' | 'rotate_m15'
  vectorDim: number
  embedding: number[]
}

export type RoundEmbeddingStats = {
  rawImageCount: number
  finalSampleCount: number
  round2DuplicationApplied: boolean
}

export type RoundEmbeddingsData = {
  round: RoundName
  trainSamples: RoundEmbeddingSample[]
  stats: RoundEmbeddingStats
}

export type TestEmbeddingSample = {
  imageId: number
  displayImageId?: number
  groupTag: string
  label: PetLabel
  vectorDim: number
  embedding: number[]
}

export type TestEmbeddingsData = {
  testSetId: string
  samples: TestEmbeddingSample[]
  totalCount: number
}

export function startPetSession(mode: string = 'default'): Promise<PetSessionStartData> {
  return request<PetSessionStartData>('/pet/sessions/start', {
    method: 'POST',
    body: JSON.stringify({ mode }),
  })
}

export function postRoundEmbeddings(
  sessionId: string,
  round: RoundName,
  labeledItems: RoundEmbeddingLabeledItem[],
): Promise<RoundEmbeddingsData> {
  return request<RoundEmbeddingsData>(`/pet/sessions/${encodeURIComponent(sessionId)}/rounds/${round}/embeddings`, {
    method: 'POST',
    body: JSON.stringify({ labeledItems }),
  })
}

export function postTestEmbeddings(
  sessionId: string,
  round: TestRoundName,
  fixedTestSetId: string,
): Promise<TestEmbeddingsData> {
  return request<TestEmbeddingsData>(`/pet/sessions/${encodeURIComponent(sessionId)}/rounds/${round}/test-embeddings`, {
    method: 'POST',
    body: JSON.stringify({ fixedTestSetId }),
  })
}
