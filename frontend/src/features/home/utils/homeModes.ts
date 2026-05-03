export type HomeModeOption = {
  id: 'story' | 'advanced'
  to: string
  title: string
}

export const HOME_MODE_OPTIONS: HomeModeOption[] = [
  {
    id: 'story',
    to: '/story',
    title: '스토리 모드',
  },
  {
    id: 'advanced',
    to: '/pet',
    title: '심화 모드',
  },
]
