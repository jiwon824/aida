/**
 * MNIST 학습 실험 타입 정의
 *
 * 9단계 학습 흐름에서 사용하는 타입들.
 * 페이지/컴포넌트/스토리지가 공유한다.
 */

/** 9단계 학습 흐름의 각 단계 식별자 */
export type MnistStageId =
  | 'baseline-test'
  | 'baseline-insight'
  | 'collect-round1'
  | 'train-round1'
  | 'retest-round1'
  | 'insight-round2'
  | 'collect-round2'
  | 'train-round2'
  | 'challenge-result'
  | 'retest-round2'
  | 'final-compare'

/** 단계 순서 배열 (인덱스로 이동할 때 사용) */
export const STAGE_ORDER: readonly MnistStageId[] = [
  'baseline-test',
  'baseline-insight',
  'collect-round1',
  'train-round1',
  'retest-round1',
  'insight-round2',
  'collect-round2',
  'train-round2',
  'retest-round2',
  'final-compare',
] as const

export const CHALLENGE_STAGE_ORDER: readonly MnistStageId[] = [
  'collect-round2',
  'train-round2',
  'challenge-result',
] as const

/** 단계별 표시 정보 */
export type MnistStageInfo = {
  id: MnistStageId
  label: string
  shortLabel: string
}

/** 단계별 메타데이터 */
export const STAGE_META: Record<MnistStageId, MnistStageInfo> = {
  'baseline-test': {
    id: 'baseline-test',
    label: '멍청이 테스트',
    shortLabel: '테스트',
  },
  'baseline-insight': {
    id: 'baseline-insight',
    label: '왜 멍청할까?',
    shortLabel: '추론',
  },
  'collect-round1': {
    id: 'collect-round1',
    label: '데이터 수집',
    shortLabel: '수집',
  },
  'train-round1': {
    id: 'train-round1',
    label: '1차 재학습',
    shortLabel: '학습',
  },
  'retest-round1': {
    id: 'retest-round1',
    label: '1차 재테스트',
    shortLabel: '재테스트',
  },
  'insight-round2': {
    id: 'insight-round2',
    label: '더 똑똑해지려면?',
    shortLabel: '추론',
  },
  'collect-round2': {
    id: 'collect-round2',
    label: '추가 데이터 수집',
    shortLabel: '수집',
  },
  'train-round2': {
    id: 'train-round2',
    label: '2차 재학습',
    shortLabel: '학습',
  },
  'challenge-result': {
    id: 'challenge-result',
    label: '도전 결과 비교',
    shortLabel: '결과',
  },
  'retest-round2': {
    id: 'retest-round2',
    label: '2차 재테스트',
    shortLabel: '재테스트',
  },
  'final-compare': {
    id: 'final-compare',
    label: '최종 결과 비교',
    shortLabel: '결과비교',
  },
}

/** 캔버스에서 수집한 손글씨 샘플 */
export type MnistMode = 'tutorial' | 'challenge'

export type MnistSample = {
  id?: string
  remoteImageId?: number
  /** 28×28 픽셀 데이터 (Float32, 0~1 범위) */
  imageData: Float32Array
  /** 정답 레이블 (0~9) */
  label: number
  sourceMode?: MnistMode
  /** 수집 시각 */
  collectedAt: number
  updatedAt?: number
}

/** 테스트 시 하나의 예측 평가 기록 */
export type MnistEvalRecord = {
  /** 사용자가 의도한 숫자 (없으면 undefined — baseline에서는 알 수 없을 수 있음) */
  intended?: number
  /** 모델이 예측한 숫자 */
  predicted: number
  /** 최상위 확률 */
  confidence: number
  /** 맞았는지 여부 (intended가 있을 때만 유효) */
  correct?: boolean
}

/** 학습 1회 요약 */
export type MnistTrainSummary = {
  /** 학습에 사용된 샘플 수 */
  sampleCount: number
  /** 총 에폭 수 */
  epochs: number
  /** 최종 loss */
  finalLoss: number
  /** 최종 학습 정확도 (train set 기준, 과적합으로 높게 나옴) */
  finalAccuracy: number
  /** 사용자 80:20 held-out 정확도 (내 글씨 검증) */
  valAccuracy: number
  /** MNIST 공식 테스트셋 1,000장 정확도 (일반화 검증) */
  testAccuracy: number | null
  /** valAccuracy ⨯ testAccuracy 조화 평균. 둘 다 있을 때만 산출되는 통합 점수 */
  accuracy: number | null
  /** Whether this run updated the persisted best personal model. */
  savedAsBest?: boolean
  /** 학습 완료 시각 */
  trainedAt: number
}

/** 라운드별 실험 데이터 */
export type MnistTrainRun = MnistTrainSummary & {
  id: string
  mode: MnistMode
  digitCounts: number[]
}

export type MnistRoundData = {
  samples: MnistSample[]
  evalRecords: MnistEvalRecord[]
  trainSummary: MnistTrainSummary | null
}
