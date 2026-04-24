/**
 * MNIST 실험 데이터 localStorage 구현체
 *
 * 새로고침 후에도 진행 상황이 유지된다.
 * imageData(Float32Array)는 일반 배열로 직렬화하여 저장한다.
 */

import type { MnistEvalRecord, MnistRoundData, MnistSample, MnistStageId, MnistTrainSummary } from '../types'
import type { MnistStorage } from './mnistStorage'

const STORAGE_KEY = 'aida_mnist_v1'

type SerializedSample = Omit<MnistSample, 'imageData'> & { imageData: number[] }

type PersistedState = {
  currentStage: MnistStageId
  baselineRecords: MnistEvalRecord[]
  round1: { samples: SerializedSample[]; evalRecords: MnistEvalRecord[]; trainSummary: MnistTrainSummary | null }
  round2: { samples: SerializedSample[]; evalRecords: MnistEvalRecord[]; trainSummary: MnistTrainSummary | null }
}

function emptyRound() {
  return { samples: [], evalRecords: [], trainSummary: null }
}

function defaultState(): PersistedState {
  return { currentStage: 'baseline-test', baselineRecords: [], round1: emptyRound(), round2: emptyRound() }
}

function load(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as PersistedState
  } catch {
    // 손상된 데이터는 초기화
  }
  return defaultState()
}

function persist(state: PersistedState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // 용량 초과 등 무시
  }
}

function deserializeSamples(list: SerializedSample[]): MnistSample[] {
  return list.map((s) => ({ ...s, imageData: new Float32Array(s.imageData) }))
}

export function createLocalStorageMnistStorage(): MnistStorage {
  let state = load()

  return {
    getCurrentStage: () => state.currentStage,
    setCurrentStage: (stage) => { state = { ...state, currentStage: stage }; persist(state) },

    getBaselineRecords: () => [...state.baselineRecords],
    addBaselineRecord: (record) => {
      state = { ...state, baselineRecords: [...state.baselineRecords, record] }
      persist(state)
    },

    getRoundData: (round): MnistRoundData => {
      const r = round === 1 ? state.round1 : state.round2
      return { samples: deserializeSamples(r.samples), evalRecords: [...r.evalRecords], trainSummary: r.trainSummary }
    },
    addSample: (round, sample) => {
      const key = round === 1 ? 'round1' : 'round2'
      const serialized = { ...sample, imageData: Array.from(sample.imageData) }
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

    reset: () => { state = defaultState(); localStorage.removeItem(STORAGE_KEY) },
  }
}
