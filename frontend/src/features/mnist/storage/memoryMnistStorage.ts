import type {
  MnistEvalRecord,
  MnistProgress,
  MnistRoundData,
  MnistSample,
  MnistStageId,
  MnistTrainRun,
} from '../types'

import type { MnistStorage } from './mnistStorage'

function createEmptyRound(): MnistRoundData {
  return {
    samples: [],
    evalRecords: [],
    trainSummary: null,
  }
}

function createSampleId() {
  return `mnist-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function createMemoryMnistStorage(): MnistStorage {
  let currentStage: MnistStageId = 'baseline-test'
  let baselineRecords: MnistEvalRecord[] = []
  let round1: MnistRoundData = createEmptyRound()
  let round2: MnistRoundData = createEmptyRound()
  let samples: MnistSample[] = []
  let progress: MnistProgress = { tutorialCompleted: false }
  let trainRuns: MnistTrainRun[] = []

  function getRound(round: 1 | 2): MnistRoundData {
    return round === 1 ? round1 : round2
  }

  function updateRoundSample(id: string, patch: Partial<MnistSample>) {
    const updateSamples = (round: MnistRoundData) => ({
      ...round,
      samples: round.samples.map((stored) =>
        stored.id === id ? { ...stored, ...patch, id, updatedAt: Date.now() } : stored,
      ),
    })

    round1 = updateSamples(round1)
    round2 = updateSamples(round2)
  }

  function deleteRoundSample(id: string) {
    round1 = { ...round1, samples: round1.samples.filter((sample) => sample.id !== id) }
    round2 = { ...round2, samples: round2.samples.filter((sample) => sample.id !== id) }
  }

  return {
    getCurrentStage: () => currentStage,
    setCurrentStage: (stage) => {
      currentStage = stage
    },

    getBaselineRecords: () => [...baselineRecords],
    addBaselineRecord: (record) => {
      baselineRecords = [...baselineRecords, record]
    },

    getRoundData: (round) => {
      const data = getRound(round)
      return {
        samples: [...data.samples],
        evalRecords: [...data.evalRecords],
        trainSummary: data.trainSummary,
      }
    },
    addSample: (round, sample) => {
      if (round === 1) {
        round1 = { ...round1, samples: [...round1.samples, sample] }
      } else {
        round2 = { ...round2, samples: [...round2.samples, sample] }
      }
    },
    setTrainSummary: (round, summary) => {
      if (round === 1) {
        round1 = { ...round1, trainSummary: summary }
      } else {
        round2 = { ...round2, trainSummary: summary }
      }
    },
    addEvalRecord: (round, record) => {
      if (round === 1) {
        round1 = { ...round1, evalRecords: [...round1.evalRecords, record] }
      } else {
        round2 = { ...round2, evalRecords: [...round2.evalRecords, record] }
      }
    },

    getSamples: async () => [...samples],
    addCumulativeSample: async (sample) => {
      const nextSample = { ...sample, id: sample.id ?? createSampleId() }
      samples = [...samples, nextSample]
      return nextSample
    },
    updateSample: async (id, sample) => {
      samples = samples.map((stored) =>
        stored.id === id ? { ...stored, ...sample, id, updatedAt: Date.now() } : stored,
      )
      updateRoundSample(id, sample)
    },
    deleteSample: async (id) => {
      samples = samples.filter((sample) => sample.id !== id)
      deleteRoundSample(id)
    },

    getProgress: () => ({ ...progress }),
    markTutorialCompleted: () => {
      progress = { ...progress, tutorialCompleted: true }
    },

    getTrainRuns: () => [...trainRuns],
    addTrainRun: (run) => {
      trainRuns = [...trainRuns, run]
    },

    reset: () => {
      currentStage = 'baseline-test'
      baselineRecords = []
      round1 = createEmptyRound()
      round2 = createEmptyRound()
      samples = []
      progress = { tutorialCompleted: false }
      trainRuns = []
    },
  }
}
