import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ensureStoryPetSession } from './petStoryBridge'

const startPetSessionMock = vi.fn()
const loadBiasedDatasetMock = vi.fn()
const loadDiverseDatasetMock = vi.fn()

function createStorageMock() {
  const store = new Map<string, string>()

  return {
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    removeItem: (key: string) => {
      store.delete(key)
    },
    setItem: (key: string, value: string) => {
      store.set(key, value)
    },
  }
}

const localStorageMock = createStorageMock()
const sessionStorageMock = createStorageMock()

vi.stubGlobal('window', {
  localStorage: localStorageMock,
  sessionStorage: sessionStorageMock,
})

vi.stubGlobal('localStorage', localStorageMock)
vi.stubGlobal('sessionStorage', sessionStorageMock)

vi.mock('@/api/pet', () => ({
  startPetSession: (...args: unknown[]) => startPetSessionMock(...args),
  postRoundEmbeddings: vi.fn(),
  postTestEmbeddings: vi.fn(),
}))

vi.mock('@/features/pet/utils/datasetLoader', () => ({
  loadBiasedDataset: (...args: unknown[]) => loadBiasedDatasetMock(...args),
  loadDiverseDataset: (...args: unknown[]) => loadDiverseDatasetMock(...args),
}))

describe('ensureStoryPetSession', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorageMock.clear()
    sessionStorageMock.clear()

    loadBiasedDatasetMock.mockResolvedValue({
      train: [{ id: 'biased-train' }],
      test: [{ id: 'biased-test' }],
    })
    loadDiverseDatasetMock.mockResolvedValue({
      additional_train: [{ id: 'diverse-train' }],
    })
  })

  it('skips starting a server pet session when dev auth login is active', async () => {
    localStorage.setItem('aida:dev-auth', '1')

    await expect(ensureStoryPetSession()).resolves.toMatchObject({
      sessionId: undefined,
      biasedData: [{ id: 'biased-train' }],
      diverseData: [{ id: 'diverse-train' }],
      testData: [{ id: 'biased-test' }],
    })

    expect(startPetSessionMock).not.toHaveBeenCalled()
    expect(loadBiasedDatasetMock).toHaveBeenCalledWith(undefined, undefined)
    expect(loadDiverseDatasetMock).toHaveBeenCalledWith(undefined, undefined)
  })
})