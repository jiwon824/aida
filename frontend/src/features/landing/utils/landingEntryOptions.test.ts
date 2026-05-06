import { describe, expect, it } from 'vitest'

import { LANDING_ENTRY_OPTIONS } from './landingEntryOptions'

describe('LANDING_ENTRY_OPTIONS', () => {
  it('shows village-friendly entry actions', () => {
    expect(LANDING_ENTRY_OPTIONS.map((option) => option.label)).toEqual([
      '이야기 시작하기',
      '로그인하기',
    ])
  })

  it('routes first-time users to story onboarding and returning users to login', () => {
    expect(LANDING_ENTRY_OPTIONS.map((option) => option.to)).toEqual([
      '/story/onboarding',
      '/login',
    ])
  })
})
