export type LandingEntryOption = {
  id: 'start' | 'return'
  label: string
  to: string
  tone: 'primary' | 'secondary'
}

export const LANDING_ENTRY_OPTIONS: LandingEntryOption[] = [
  {
    id: 'start',
    label: '처음 시작하기',
    to: '/story/onboarding',
    tone: 'primary',
  },
  {
    id: 'return',
    label: '내 마을로 들어가기',
    to: '/login',
    tone: 'secondary',
  },
]
