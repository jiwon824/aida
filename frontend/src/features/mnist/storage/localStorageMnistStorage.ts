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

const STORAGE_KEY = 'aida_mnist_v1'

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

function load(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return normalizeState(JSON.parse(raw) as Partial<PersistedState>)
  } catch {
    // Ignore corrupted local data and start fresh.
  }
  return defaultState()
}

function persist(state: PersistedState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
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

export function createLocalStorageMnistStorage(): MnistStorage {
  let state = load()

  return {
    getCurrentStage: () => state.currentStage,
    setCurrentStage: (stage) => {
      state = { ...state, currentStage: stage }
      persist(state)
    },

    getBaselineRecords: () => [...state.baselineRecords],
    addBaselineRecord: (record) => {
      state = { ...state, baselineRecords: [...state.baselineRecords, record] }
      persist(state)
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
      persist(state)
    },
    setTrainSummary: (round, summary) => {
      const key = round === 1 ? 'round1' : 'round2'
      state = { ...state, [key]: { ...state[key], trainSummary: summary } }
      persist(state)
    },
    addEvalRecord: (round, record) => {
      const key = round === 1 ? 'round1' : 'round2'
      state = { ...state, [key]: { ...state[key], evalRecords: [...state[key].evalRecords, record] } }
      persist(state)
    },

    getSamples: getStoredMnistSamples,
    addCumulativeSample: addStoredMnistSample,
    updateSample: updateStoredMnistSample,
    deleteSample: deleteStoredMnistSample,

    getProgress: () => ({ ...state.progress }),
    markTutorialCompleted: () => {
      state = { ...state, progress: { ...state.progress, tutorialCompleted: true } }
      persist(state)
    },

    getTrainRuns: () => [...state.trainRuns],
    addTrainRun: (run) => {
      state = { ...state, trainRuns: [...state.trainRuns, run] }
      persist(state)
    },

    reset: () => {
      state = defaultState()
      localStorage.removeItem(STORAGE_KEY)
      void clearStoredMnistSamples()
    },
  }
}
