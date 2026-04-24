export type PetFlowStage =
  | 'intro'
  | 'labeling-1'
  | 'training-1'
  | 'reflect-1'
  | 'labeling-2'
  | 'training-2'
  | 'reflect-2'

export interface PetFlowStep {
  id: PetFlowStage
  shortLabel: string
  fullLabel: string
}

export const PET_FLOW_STEPS: PetFlowStep[] = [
  { id: 'intro', shortLabel: '시작', fullLabel: '오늘 실험에서 무엇을 할지 안내를 보는 단계' },
  { id: 'labeling-1', shortLabel: '1차 라벨링', fullLabel: '편향된 사진을 직접 분류하는 단계' },
  { id: 'training-1', shortLabel: '1차 학습', fullLabel: '1차 라벨링 결과로 AI를 학습시키는 단계' },
  { id: 'reflect-1', shortLabel: '1차 결과', fullLabel: '첫 시험 결과와 편향을 확인하는 단계' },
  { id: 'labeling-2', shortLabel: '2차 라벨링', fullLabel: '더 다양한 사진을 추가로 분류하는 단계' },
  { id: 'training-2', shortLabel: '2차 학습', fullLabel: '전체 데이터로 다시 학습시키는 단계' },
  { id: 'reflect-2', shortLabel: '최종 반영', fullLabel: '두 번의 시험 결과를 비교하는 단계' },
]

export function getStageIndex(stage: PetFlowStage): number {
  const index = PET_FLOW_STEPS.findIndex((step) => step.id === stage)
  return index >= 0 ? index : 0
}

export function getStageStatusText(stage: PetFlowStage): string {
  switch (stage) {
    case 'training-1':
      return '1차 라벨을 바탕으로 AI가 첫 학습을 진행 중이에요.'
    case 'training-2':
      return '2차 라벨까지 합쳐서 AI가 다시 배우는 중이에요.'
    case 'reflect-1':
      return '첫 시험 결과를 보고 무엇을 잘못 배웠는지 살펴봐요.'
    case 'reflect-2':
      return '최종 시험 결과를 비교하며 얼마나 나아졌는지 확인해요.'
    default:
      return PET_FLOW_STEPS[getStageIndex(stage)].fullLabel
  }
}

export function getPreviousStage(stage: PetFlowStage): PetFlowStage | null {
  switch (stage) {
    case 'labeling-1':
    case 'reflect-1':
      return 'intro'
    case 'labeling-2':
    case 'reflect-2':
      return 'reflect-1'
    default:
      return null
  }
}

export function canGoBackFromStage(stage: PetFlowStage): boolean {
  return getPreviousStage(stage) !== null
}