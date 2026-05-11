import { ApiError } from '@/api/client'
import {
  postRoundEmbeddings,
  postTestEmbeddings,
  startPetSession,
  type RoundEmbeddingLabeledItem,
  type RoundEmbeddingsData,
  type RoundName,
  type TestEmbeddingsData,
  type TestRoundName,
} from '@/api/pet'
import { DEV_AUTH_STORAGE_KEY } from '@/features/auth/utils/devAuth'
import {
  loadBiasedDataset,
  loadDiverseDataset,
  type DatasetItem,
} from '@/features/pet/utils/datasetLoader'

export interface StoryPetBootstrapResult {
  sessionId?: string
  fixedTestSetId?: string
  displayOrder?: Record<string, number[]>
  issuedAt?: string
  expiresAt?: string
  biasedData: DatasetItem[]
  diverseData: DatasetItem[]
  testData: DatasetItem[]
}

export interface StoryPetRoundBridgeResult {
  embeddings: RoundEmbeddingsData
  testEmbeddings: TestEmbeddingsData
}

const PET_STORY_DEV_BYPASS_KEY = 'pet-story-dev-bypass'

function isDevBypassEnabled() {
  if (!import.meta.env.DEV || typeof window === 'undefined') return false

  return window.sessionStorage.getItem(PET_STORY_DEV_BYPASS_KEY) === 'true'
    || window.localStorage.getItem(DEV_AUTH_STORAGE_KEY) === '1'
}

export function setPetStoryDevBypass(enabled: boolean) {
  if (typeof window === 'undefined') return
  if (enabled) {
    window.sessionStorage.setItem(PET_STORY_DEV_BYPASS_KEY, 'true')
    return
  }
  window.sessionStorage.removeItem(PET_STORY_DEV_BYPASS_KEY)
}

export function getPetStoryDevBypass() {
  return isDevBypassEnabled()
}

export async function ensureStoryPetSession(sessionId?: string): Promise<StoryPetBootstrapResult> {
  let nextSessionId = sessionId
  let fixedTestSetId: string | undefined
  let displayOrder: Record<string, number[]> | undefined
  let issuedAt: string | undefined
  let expiresAt: string | undefined

  if (!nextSessionId && !isDevBypassEnabled()) {
    try {
      const started = await startPetSession('default')
      nextSessionId = started.sessionId
      fixedTestSetId = started.fixedTestSetId
      displayOrder = started.displayOrder
      issuedAt = started.issuedAt
      expiresAt = started.expiresAt
    } catch (error) {
      if (shouldRedirectToLogin(error)) {
        throw error
      }
      nextSessionId = undefined
    }
  }

  const [round1Manifest, round2Manifest] = await Promise.all([
    loadBiasedDataset(nextSessionId, displayOrder),
    loadDiverseDataset(nextSessionId, displayOrder),
  ])

  return {
    sessionId: nextSessionId,
    fixedTestSetId,
    displayOrder,
    issuedAt,
    expiresAt,
    biasedData: round1Manifest.train,
    diverseData: round2Manifest.additional_train,
    testData: round1Manifest.test,
  }
}

export async function requestStoryPetRound(
  sessionId: string | undefined,
  fixedTestSetId: string | undefined,
  round: RoundName,
  labeledItems: RoundEmbeddingLabeledItem[],
): Promise<StoryPetRoundBridgeResult | null> {
  if (!sessionId || !fixedTestSetId) {
    return null
  }

  const testRound: TestRoundName = round === 'round1' ? 'round1_test' : 'round2_test'
  const [embeddings, testEmbeddings] = await Promise.all([
    postRoundEmbeddings(sessionId, round, labeledItems),
    postTestEmbeddings(sessionId, testRound, fixedTestSetId),
  ])

  return {
    embeddings,
    testEmbeddings,
  }
}

export function shouldRedirectToLogin(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401
}

export function shouldResetStoryPetSession(error: unknown): boolean {
  return error instanceof ApiError && error.status === 422
}
