import type {
  MnistEvalRecord,
  MnistProgress,
  MnistRoundData,
  MnistSample,
  MnistStageId,
  MnistTrainRun,
  MnistTrainSummary,
} from '../types'
import { deleteMnistImage, fetchMnistImages, saveMnistImage } from '@/api/mnist'
import { imageUrlToMnistImageData, mnistSampleToPngBlob } from '@/features/mnist/utils/mnistSampleImage'
import type { MnistStorage } from './mnistStorage'
import {
  addStoredMnistSample,
  clearStoredMnistSamples,
  deleteStoredMnistSample,
  getStoredMnistSamples,
  updateStoredMnistSample,
} from './mnistSampleDb'

const STORAGE_KEY_PREFIX = 'aida_mnist_v1'

type SerializedSample = Omit<MnistSample, 'imageData'> & { imageData: number[] }

type SerializedRound = {
  samples: SerializedSample[]
  evalRecords: MnistEvalRecord[]
  trainSummary: MnistTrainSummary | null
}

type PersistedState = {
  currentStage: MnistStageId
  baselineRecords: MnistEvalRecord[]
  round1: SerializedRound
  round2: SerializedRound
  progress: MnistProgress
  trainRuns: MnistTrainRun[]
}

function emptyRound(): SerializedRound {
  return { samples: [], evalRecords: [], trainSummary: null }
}

function defaultState(): PersistedState {
  return {
    currentStage: 'baseline-test',
    baselineRecords: [],
    round1: emptyRound(),
    round2: emptyRound(),
    progress: { tutorialCompleted: false },
    trainRuns: [],
  }
}

function normalizeState(value: Partial<PersistedState>): PersistedState {
  const base = defaultState()
  return {
    ...base,
    ...value,
    round1: { ...base.round1, ...value.round1 },
    round2: { ...base.round2, ...value.round2 },
    progress: { ...base.progress, ...value.progress },
    trainRuns: value.trainRuns ?? [],
  }
}

function getStorageKey(ownerKey: string) {
  return `${STORAGE_KEY_PREFIX}:${ownerKey}`
}

function canSyncWithBackend(ownerKey: string) {
  return ownerKey.startsWith('user:')
}

function remoteSampleId(remoteImageId: number) {
  return `remote-${remoteImageId}`
}

function load(storageKey: string): PersistedState {
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw) return normalizeState(JSON.parse(raw) as Partial<PersistedState>)
  } catch {
    // Ignore corrupted local data and start fresh.
  }
  return defaultState()
}

function persist(storageKey: string, state: PersistedState) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state))
  } catch {
    // Storage can fail when quota is exceeded. UI flows handle missing persistence.
  }
}

function serializeSample(sample: MnistSample): SerializedSample {
  return { ...sample, imageData: Array.from(sample.imageData) }
}

function deserializeSample(sample: SerializedSample): MnistSample {
  return { ...sample, imageData: new Float32Array(sample.imageData) }
}

function deserializeSamples(list: SerializedSample[]): MnistSample[] {
  return list.map(deserializeSample)
}

export function createLocalStorageMnistStorage(ownerKey: string): MnistStorage {
  const storageKey = getStorageKey(ownerKey)
  const shouldSyncBackend = canSyncWithBackend(ownerKey)
  let state = load(storageKey)

  const updateRoundSample = (id: string, patch: Partial<MnistSample>) => {
    const updateRound = (round: SerializedRound): SerializedRound => ({
      ...round,
      samples: round.samples.map((stored) => {
        if (stored.id !== id) return stored

        return serializeSample({
          ...deserializeSample(stored),
          ...patch,
          id,
          updatedAt: Date.now(),
        })
      }),
    })

    state = {
      ...state,
      round1: updateRound(state.round1),
      round2: updateRound(state.round2),
    }
    persist(storageKey, state)
  }

  const deleteRoundSample = (id: string) => {
    state = {
      ...state,
      round1: {
        ...state.round1,
        samples: state.round1.samples.filter((sample) => sample.id !== id),
      },
      round2: {
        ...state.round2,
        samples: state.round2.samples.filter((sample) => sample.id !== id),
      },
    }
    persist(storageKey, state)
  }

  const uploadSample = async (sample: MnistSample): Promise<number | null> => {
    if (!shouldSyncBackend) return null

    try {
      const image = await mnistSampleToPngBlob(sample)
      const response = await saveMnistImage({ image, label: sample.label })
      return response.imageId
    } catch {
      return null
    }
  }

  const deleteRemoteImage = async (remoteImageId: number | undefined) => {
    if (!shouldSyncBackend || remoteImageId === undefined) return

    try {
      await deleteMnistImage(remoteImageId)
    } catch {
      // Local deletion should not be blocked by a temporary backend failure.
    }
  }

  const importRemoteSamples = async (localSamples: MnistSample[]) => {
    if (!shouldSyncBackend) return localSamples

    try {
      const localRemoteIds = new Set(localSamples.map((sample) => sample.remoteImageId).filter((id): id is number => id !== undefined))
      const importedSamples: MnistSample[] = []
      let page = 0
      const size = 100

      while (true) {
        const response = await fetchMnistImages({ page, size })

        for (const item of response.items) {
          if (localRemoteIds.has(item.id)) continue

          try {
            const imageData = await imageUrlToMnistImageData(item.imageUrl)
            const sample: MnistSample = {
              id: remoteSampleId(item.id),
              remoteImageId: item.id,
              imageData,
              label: item.label,
              sourceMode: 'challenge',
              collectedAt: Date.parse(item.createdAt) || Date.now(),
            }
            await addStoredMnistSample(ownerKey, sample)
            importedSamples.push(sample)
            localRemoteIds.add(item.id)
          } catch {
            // Skip images that cannot be read by the browser, but keep the flow usable.
          }
        }

        if (!response.hasNext) break
        page += 1
      }

      return [...localSamples, ...importedSamples]
    } catch {
      return localSamples
    }
  }

  return {
    getCurrentStage: () => state.currentStage,
    setCurrentStage: (stage) => {
      state = { ...state, currentStage: stage }
      persist(storageKey, state)
    },

    getBaselineRecords: () => [...state.baselineRecords],
    addBaselineRecord: (record) => {
      state = { ...state, baselineRecords: [...state.baselineRecords, record] }
      persist(storageKey, state)
    },

    getRoundData: (round): MnistRoundData => {
      const r = round === 1 ? state.round1 : state.round2
      return {
        samples: deserializeSamples(r.samples),
        evalRecords: [...r.evalRecords],
        trainSummary: r.trainSummary,
      }
    },
    addSample: (round, sample) => {
      const key = round === 1 ? 'round1' : 'round2'
      const serialized = serializeSample(sample)
      state = { ...state, [key]: { ...state[key], samples: [...state[key].samples, serialized] } }
      persist(storageKey, state)
    },
    setTrainSummary: (round, summary) => {
      const key = round === 1 ? 'round1' : 'round2'
      state = { ...state, [key]: { ...state[key], trainSummary: summary } }
      persist(storageKey, state)
    },
    addEvalRecord: (round, record) => {
      const key = round === 1 ? 'round1' : 'round2'
      state = { ...state, [key]: { ...state[key], evalRecords: [...state[key].evalRecords, record] } }
      persist(storageKey, state)
    },

    getSamples: async () => importRemoteSamples(await getStoredMnistSamples(ownerKey)),
    addCumulativeSample: async (sample) => {
      const savedSample = await addStoredMnistSample(ownerKey, sample)
      const remoteImageId = await uploadSample(savedSample)

      if (remoteImageId === null || !savedSample.id) {
        return savedSample
      }

      await updateStoredMnistSample(ownerKey, savedSample.id, { remoteImageId })
      return { ...savedSample, remoteImageId }
    },
    updateSample: async (id, patch) => {
      const samples = await getStoredMnistSamples(ownerKey)
      const current = samples.find((sample) => sample.id === id)
      await updateStoredMnistSample(ownerKey, id, patch)
      updateRoundSample(id, patch)

      if (!current) return

      const nextSample = { ...current, ...patch, id, updatedAt: Date.now() }
      const remoteImageId = await uploadSample(nextSample)
      if (remoteImageId === null) return

      await deleteRemoteImage(current.remoteImageId)
      await updateStoredMnistSample(ownerKey, id, { remoteImageId })
      updateRoundSample(id, { remoteImageId })
    },
    deleteSample: async (id) => {
      const samples = await getStoredMnistSamples(ownerKey)
      const current = samples.find((sample) => sample.id === id)
      await deleteStoredMnistSample(ownerKey, id)
      deleteRoundSample(id)
      await deleteRemoteImage(current?.remoteImageId)
    },

    getProgress: () => ({ ...state.progress }),
    markTutorialCompleted: () => {
      state = { ...state, progress: { ...state.progress, tutorialCompleted: true } }
      persist(storageKey, state)
    },

    getTrainRuns: () => [...state.trainRuns],
    addTrainRun: (run) => {
      state = { ...state, trainRuns: [...state.trainRuns, run] }
      persist(storageKey, state)
    },

    reset: () => {
      state = defaultState()
      localStorage.removeItem(storageKey)
      void clearStoredMnistSamples(ownerKey)
    },
  }
}
