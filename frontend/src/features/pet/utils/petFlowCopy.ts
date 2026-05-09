export type PetCopyMode = 'pet' | 'story-round1' | 'story-round2'

export interface PetIntroNoteCopy {
  title: string
  tone: 'warm' | 'cool' | 'plain'
  body: string
}

interface PetTrainingCopy {
  title: string
  description: string
}

interface PetLabelingCopy {
  stageLabel: string
  title: string
  description: string
}

interface PetReflectionCopy {
  stageLabel: string
  title: string
  description: string
  currentLabel: string
  ctaLabel?: string
}

export interface PetFlowCopy {
  training1: PetTrainingCopy
  training2: PetTrainingCopy
  labeling1: PetLabelingCopy
  labeling2: PetLabelingCopy
  reflect1: PetReflectionCopy
  reflect2: PetReflectionCopy
}

const baseFlowCopy: PetFlowCopy = {
  training1: {
    title: '동보 AI가 이름표를 배우고 있어요',
    description: '방금 붙인 이름표를 보며 고양이와 강아지를 구분할 힌트를 찾고 있어요.',
  },
  training2: {
    title: '다양한 사진으로 다시 배우는 중이에요',
    description: '처음 사진과 새 사진을 함께 보며 배경에 덜 흔들리는 기준을 다시 만들고 있어요.',
  },
  labeling1: {
    stageLabel: '1차 선택',
    title: '사진 속 친구에게 이름표를 붙여요',
    description: '마지막 장까지 고르면 동보 AI가 네 이름표를 보고 배워요.',
  },
  labeling2: {
    stageLabel: '2차 선택',
    title: '다양한 사진에도 이름표를 붙여요',
    description: '배경이 달라도 사진 속 친구를 보고 같은 기준으로 골라 주세요.',
  },
  reflect1: {
    stageLabel: '1차 결과',
    title: '첫번째 학습 결과',
    description: '초록 마당은 맞힌 사진, 빨간 마당은 헷갈린 사진이에요.',
    currentLabel: '1차 시험',
    ctaLabel: '다양한 사진 붙이기',
  },
  reflect2: {
    stageLabel: '비교 결과',
    title: '두번째 학습 결과',
    description: '버튼을 누르면 첫 결과와 두 번째 결과의 마당이 차례대로 바뀌어요.',
    currentLabel: '2차 시험',
  },
}

const storyRound1Overrides: Partial<PetFlowCopy> = {
  reflect1: {
    ...baseFlowCopy.reflect1,
    title: '첫번째 학습 결과',
    ctaLabel: '스토리 이어보기',
  },
}

const storyRound2Overrides: Partial<PetFlowCopy> = {
  reflect2: {
    ...baseFlowCopy.reflect2,
    title: '두번째 학습 결과',
    ctaLabel: '다음 이야기로',
  },
}

function mergeCopy(overrides: Partial<PetFlowCopy>): PetFlowCopy {
  return {
    training1: { ...baseFlowCopy.training1, ...overrides.training1 },
    training2: { ...baseFlowCopy.training2, ...overrides.training2 },
    labeling1: { ...baseFlowCopy.labeling1, ...overrides.labeling1 },
    labeling2: { ...baseFlowCopy.labeling2, ...overrides.labeling2 },
    reflect1: { ...baseFlowCopy.reflect1, ...overrides.reflect1 },
    reflect2: { ...baseFlowCopy.reflect2, ...overrides.reflect2 },
  }
}

export function getPetFlowCopy(mode: PetCopyMode): PetFlowCopy {
  if (mode === 'story-round1') return mergeCopy(storyRound1Overrides)
  if (mode === 'story-round2') return mergeCopy(storyRound2Overrides)
  return mergeCopy({})
}

export function getPetIntroNotesCopy(): PetIntroNoteCopy[] {
  return [
    {
      title: '먼저',
      tone: 'warm',
      body: '편향 사진으로 먼저 이름표를 붙여요.',
    },
    {
      title: '다음',
      tone: 'cool',
      body: '다양한 사진까지 보고 다시 가르쳐요.',
    },
    {
      title: '비교',
      tone: 'plain',
      body: '초록과 빨강 마당으로 결과 차이를 봐요.',
    },
  ]
}
