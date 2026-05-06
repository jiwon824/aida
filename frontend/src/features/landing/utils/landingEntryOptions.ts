export type LandingEntryOption = {
  id: 'start' | 'return'
  label: string
  to: string
  tone: 'primary' | 'secondary'
}

export const LANDING_ENTRY_OPTIONS: LandingEntryOption[] = [
  {
    id: 'start',
    label: '이야기 시작하기',
    to: '/story/onboarding',
    tone: 'primary',
  },
  {
    id: 'return',
    label: '로그인하기',
    to: '/login',
    tone: 'secondary',
  },
]
