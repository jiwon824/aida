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
  { id: 'intro', shortLabel: '시작', fullLabel: '사진을 고르고 AI 결과를 비교해요.' },
  { id: 'labeling-1', shortLabel: '1차 라벨링', fullLabel: '첫 사진 묶음을 직접 골라요.' },
  { id: 'training-1', shortLabel: '1차 학습', fullLabel: 'AI가 첫 기준을 배우고 있어요.' },
  { id: 'reflect-1', shortLabel: '1차 결과', fullLabel: '어떤 사진에서 흔들렸는지 봐요.' },
  { id: 'labeling-2', shortLabel: '2차 라벨링', fullLabel: '더 다양한 사진을 추가해요.' },
  { id: 'training-2', shortLabel: '2차 학습', fullLabel: 'AI가 더 넓은 기준을 다시 배워요.' },
  { id: 'reflect-2', shortLabel: '최종 반영', fullLabel: '두 결과를 나란히 비교해요.' },
]

export const PET_STAGE_PANEL_STEPS: PetFlowStep[] = [
  { id: 'labeling-1', shortLabel: '라벨링', fullLabel: '사진에 이름표를 붙여요.' },
  { id: 'training-1', shortLabel: '학습', fullLabel: 'AI가 이름표 기준을 배워요.' },
  { id: 'reflect-1', shortLabel: '결과', fullLabel: 'AI가 어떤 사진을 헷갈렸는지 봐요.' },
]

export function getStageIndex(stage: PetFlowStage): number {
  const index = PET_FLOW_STEPS.findIndex((step) => step.id === stage)
  return index >= 0 ? index : 0
}

export function getStagePanelIndex(stage: PetFlowStage): number {
  switch (stage) {
    case 'labeling-1':
    case 'labeling-2':
      return 0
    case 'training-1':
    case 'training-2':
      return 1
    case 'reflect-1':
    case 'reflect-2':
      return 2
    default:
      return -1
  }
}

export function getStagePanelState(stage: PetFlowStage, panelIndex: number): 'todo' | 'now' | 'done' {
  const currentPanelIndex = getStagePanelIndex(stage)
  if (currentPanelIndex < 0) return 'todo'

  if (stage.endsWith('-2')) {
    return panelIndex <= currentPanelIndex ? 'done' : 'now'
  }

  return panelIndex <= currentPanelIndex ? 'now' : 'todo'
}

export function getStageStatusText(stage: PetFlowStage): string {
  switch (stage) {
    case 'training-1':
      return '1차: 첫 사진 묶음으로 기준을 만드는 중이에요.'
    case 'training-2':
      return '새 사진까지 합쳐서 다시 배우는 중이에요.'
    case 'reflect-1':
      return '첫 시험에서 흔들린 사진을 확인해요.'
    case 'reflect-2':
      return '최종: 1차와 2차 결과를 비교해요.'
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