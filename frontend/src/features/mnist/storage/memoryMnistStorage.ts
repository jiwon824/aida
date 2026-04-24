/**
 * MNIST 실험 데이터 메모리 저장 구현체
 *
 * 브라우저 새로고침 시 초기화됨.
 * 이후 IndexedDB 또는 서버 저장 구현체로 교체 가능.
 */

import type { MnistEvalRecord, MnistRoundData, MnistStageId } from '../types'

import type { MnistStorage } from './mnistStorage'

function createEmptyRound(): MnistRoundData {
  return {
    samples: [],
    evalRecords: [],
    trainSummary: null,
  }
}

export function createMemoryMnistStorage(): MnistStorage {
  let currentStage: MnistStageId = 'baseline-test'
  let baselineRecords: MnistEvalRecord[] = []
  let round1: MnistRoundData = createEmptyRound()
  let round2: MnistRoundData = createEmptyRound()

  function getRound(round: 1 | 2): MnistRoundData {
    return round === 1 ? round1 : round2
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
      getRound(round).trainSummary = summary
    },
    addEvalRecord: (round, record) => {
      getRound(round).evalRecords.push(record)
    },

    reset: () => {
      currentStage = 'baseline-test'
      baselineRecords = []
      round1 = createEmptyRound()
      round2 = createEmptyRound()
    },
  }
}
