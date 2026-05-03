export type LandingEntryOption = {
  id: 'start' | 'return'
  label: string
  to: string
  tone: 'primary' | 'secondary'
}

export const LANDING_ENTRY_OPTIONS: LandingEntryOption[] = [
  {
    id: 'start',
    label: '새 주민 되기',
    to: '/story/onboarding',
    tone: 'primary',
  },
  {
    id: 'return',
    label: '이미 주민이에요',
    to: '/login',
    tone: 'secondary',
  },
]
