import type {
  MnistEvalRecord,
  MnistProgress,
  MnistRoundData,
  MnistSample,
  MnistStageId,
  MnistTrainRun,
  MnistTrainSummary,
} from '../types'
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
  let state = load(storageKey)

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

    getSamples: () => getStoredMnistSamples(ownerKey),
    addCumulativeSample: (sample) => addStoredMnistSample(ownerKey, sample),
    updateSample: (id, sample) => updateStoredMnistSample(ownerKey, id, sample),
    deleteSample: (id) => deleteStoredMnistSample(ownerKey, id),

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
