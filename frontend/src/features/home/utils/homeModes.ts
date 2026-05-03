export type HomeModeCard = {
  id: string
  to: string
  icon: string
  title: string
  description: string
  ctaLabel: string
}

export type HomeModeGroup = {
  id: 'story' | 'advanced'
  title: string
  description: string
  guideMessage: string
  modes: HomeModeCard[]
}

const storyMode: HomeModeCard = {
  id: 'story-ch01',
  to: '/story',
  icon: 'CH01',
  title: '스토리 모드',
  description: '아이와 함께 데이터가 AI 판단을 바꾸는 과정을 이야기로 따라가요.',
  ctaLabel: '스토리 시작',
}

const advancedModes: HomeModeCard[] = [
  {
    id: 'pet',
    to: '/pet',
    icon: 'PET',
    title: '동물 데이터 실험',
    description: '고양이와 강아지 사진을 직접 라벨링하며 편향을 확인해요.',
    ctaLabel: '실험 열기',
  },
  {
    id: 'mnist',
    to: '/mnist',
    icon: '123',
    title: '숫자 학습 실험',
    description: '손글씨 숫자를 모으고 모델이 어떻게 배우는지 살펴봐요.',
    ctaLabel: '실험 열기',
  },
  {
    id: 'rag',
    to: '/rag',
    icon: 'RAG',
    title: '검색 증강 질문',
    description: '문서를 근거로 답하는 AI의 흐름을 고급 모드에서 확인해요.',
    ctaLabel: '실험 열기',
  },
]

export const HOME_MODE_GROUPS: HomeModeGroup[] = [
  {
    id: 'story',
    title: '스토리 모드',
    description: '처음 배우는 사용자를 위한 CH01 이야기형 학습',
    guideMessage: '먼저 이야기 속 선택을 따라가며 AI가 왜 다르게 판단하는지 살펴봐요.',
    modes: [storyMode],
  },
  {
    id: 'advanced',
    title: '고급 모드',
    description: '기존 실험 화면은 고급 모드로 유지',
    guideMessage: '고급 모드에서도 안내 캐릭터는 아이 하나만 사용해요.',
    modes: advancedModes,
  },
]

export function getStoryModeCard() {
  return storyMode
}

export function getAdvancedModeCards() {
  return advancedModes
}
