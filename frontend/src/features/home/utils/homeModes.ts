export type HomeModeOption = {
  id: 'pet' | 'mnist' | 'rag'
  to: string
  title: string
  eyebrow: string
  description: string
  iconLabel: string
  tone: 'featured' | 'default'
}

export const HOME_MODE_OPTIONS: HomeModeOption[] = [
  {
    id: 'pet',
    to: '/pet',
    title: '동물 관찰장',
    eyebrow: '처음 추천',
    description: '사진으로 배우기',
    iconLabel: 'PET',
    tone: 'featured',
  },
  {
    id: 'mnist',
    to: '/mnist',
    title: '숫자 훈련소',
    eyebrow: '손글씨',
    description: '숫자 써보기',
    iconLabel: '0-9',
    tone: 'default',
  },
  {
    id: 'rag',
    to: '/rag',
    title: '마을 도서관',
    eyebrow: '질문',
    description: '카드로 답 찾기',
    iconLabel: 'RAG',
    tone: 'default',
  },
]
