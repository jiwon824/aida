export type HomeModeOption = {
  id: 'story' | 'advanced'
  to: string
  title: string
  iconLabel: string
}

export const HOME_MODE_OPTIONS: HomeModeOption[] = [
  {
    id: 'story',
    to: '/story',
    title: '이야기로 배울래',
    iconLabel: '책',
  },
  {
    id: 'advanced',
    to: '/pet',
    title: '직접 실험할래',
    iconLabel: '돋보기',
  },
]
