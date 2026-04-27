import type {
  MnistEvalRecord,
  MnistProgress,
  MnistRoundData,
  MnistSample,
  MnistStageId,
  MnistTrainRun,
  MnistTrainSummary,
} from '../types'

export type MnistStorage = {
  getCurrentStage: () => MnistStageId
  setCurrentStage: (stage: MnistStageId) => void

  getBaselineRecords: () => MnistEvalRecord[]
  addBaselineRecord: (record: MnistEvalRecord) => void

  getRoundData: (round: 1 | 2) => MnistRoundData
  addSample: (round: 1 | 2, sample: MnistSample) => void
  setTrainSummary: (round: 1 | 2, summary: MnistTrainSummary) => void
  addEvalRecord: (round: 1 | 2, record: MnistEvalRecord) => void

  getSamples: () => Promise<MnistSample[]>
  addCumulativeSample: (sample: MnistSample) => Promise<MnistSample>
  updateSample: (id: string, sample: Partial<MnistSample>) => Promise<void>
  deleteSample: (id: string) => Promise<void>

  getProgress: () => MnistProgress
  markTutorialCompleted: () => void

  getTrainRuns: () => MnistTrainRun[]
  addTrainRun: (run: MnistTrainRun) => void

  reset: () => void
}
