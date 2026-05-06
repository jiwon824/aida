export type HomeModeOption = {
  id: 'story' | 'pet' | 'mnist'
  to: string
  badge: string
  title: string
  description: string
}

export const HOME_MODE_OPTIONS: HomeModeOption[] = [
  {
    id: 'story',
    to: '/story',
    badge: '스토리',
    title: '마을 이야기',
    description: '카피와 함께 이야기를 따라가며 AI가 왜 헷갈리는지 차근차근 배워요.',
  },
  {
    id: 'pet',
    to: '/pet',
    badge: '동물 실험',
    title: '동물 친구 실험실',
    description: '사진을 직접 고르며 편향이 결과를 어떻게 바꾸는지 실험해 봐요.',
  },
  {
    id: 'mnist',
    to: '/mnist',
    badge: '숫자 실험',
    title: '숫자 탐험 실험실',
    description: '숫자를 그리고 비교하면서 AI가 배우는 기준을 눈으로 확인해요.',
  },
]
