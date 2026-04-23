/**
 * MNIST 실험 데이터 저장 인터페이스
 *
 * 1차: 메모리 구현체 (memoryMnistStorage)
 * 이후: IndexedDB 또는 서버 저장으로 교체 가능
 */

import type { MnistEvalRecord, MnistRoundData, MnistSample, MnistStageId, MnistTrainSummary } from '../types'

export type MnistStorage = {
  /** 현재 단계 저장/복원 */
  getCurrentStage: () => MnistStageId
  setCurrentStage: (stage: MnistStageId) => void

  /** baseline 평가 기록 */
  getBaselineRecords: () => MnistEvalRecord[]
  addBaselineRecord: (record: MnistEvalRecord) => void

  /** 라운드별 데이터 */
  getRoundData: (round: 1 | 2) => MnistRoundData
  addSample: (round: 1 | 2, sample: MnistSample) => void
  setTrainSummary: (round: 1 | 2, summary: MnistTrainSummary) => void
  addEvalRecord: (round: 1 | 2, record: MnistEvalRecord) => void

  /** 전체 초기화 */
  reset: () => void
}
