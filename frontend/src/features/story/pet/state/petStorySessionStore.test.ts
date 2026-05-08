import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { DatasetItem } from '@/features/pet/utils/datasetLoader'
import {
  PET_STORY_SESSION_STORAGE_KEY,
  clearPersistedPetStorySession,
  loadPersistedPetStorySession,
  savePersistedPetStorySession,
} from './petStorySessionStore'

const sampleItem: DatasetItem = {
  id: 1,
  label: 1,
  path: '/dog.webp',
  note: 'dog',
}

describe('petStorySessionStore persistence', () => {
  beforeEach(() => {
    const storage = new Map<string, string>()
    vi.stubGlobal('window', {
      sessionStorage: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => {
          storage.set(key, value)
        },
        removeItem: (key: string) => {
          storage.delete(key)
        },
        clear: () => {
          storage.clear()
        },
      },
    })
    window.sessionStorage.clear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('round-trips a saved story session snapshot', () => {
    savePersistedPetStorySession({
      currentStep: 'reflect-1',
      sessionId: 'session-1',
      fixedTestSetId: 'test-1',
      displayOrder: { biased: [1] },
      issuedAt: '2026-05-06T00:00:00.000Z',
      expiresAt: '2026-05-06T01:00:00.000Z',
      biasedData: [sampleItem],
      diverseData: [sampleItem],
      testData: [sampleItem],
      round1Labels: [1],
      round2Labels: [0],
      round1Results: [],
      round2Results: [],
      round1Acc: 75,
      round2Acc: 88,
    })

    expect(loadPersistedPetStorySession()).toEqual({
      currentStep: 'reflect-1',
      sessionId: 'session-1',
      fixedTestSetId: 'test-1',
      displayOrder: { biased: [1] },
      issuedAt: '2026-05-06T00:00:00.000Z',
      expiresAt: '2026-05-06T01:00:00.000Z',
      biasedData: [sampleItem],
      diverseData: [sampleItem],
      testData: [sampleItem],
      round1Labels: [1],
      round2Labels: [0],
      round1Results: [],
      round2Results: [],
      round1Acc: 75,
      round2Acc: 88,
    })
  })

  it('returns null for invalid label arrays', () => {
    window.sessionStorage.setItem(
      PET_STORY_SESSION_STORAGE_KEY,
      JSON.stringify({
        version: 2,
        currentStep: 'labeling-1',
        biasedData: [],
        diverseData: [],
        testData: [],
        round1Labels: ['bad'],
        round2Labels: [],
        round1Results: [],
        round2Results: [],
      }),
    )

    expect(loadPersistedPetStorySession()).toBeNull()
  })

  it('clears stored story session data', () => {
    savePersistedPetStorySession({
      currentStep: 'intro',
      biasedData: [],
      diverseData: [],
      testData: [],
      round1Labels: [],
      round2Labels: [],
      round1Results: [],
      round2Results: [],
      round1Acc: 0,
      round2Acc: 0,
    })

    clearPersistedPetStorySession()

    expect(window.sessionStorage.getItem(PET_STORY_SESSION_STORAGE_KEY)).toBeNull()
  })
})
