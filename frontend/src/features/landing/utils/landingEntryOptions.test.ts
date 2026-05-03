import { describe, expect, it } from 'vitest'

import { LANDING_ENTRY_OPTIONS } from './landingEntryOptions'

describe('LANDING_ENTRY_OPTIONS', () => {
  it('shows a first-start action and a returning-user action', () => {
    expect(LANDING_ENTRY_OPTIONS.map((option) => option.label)).toEqual([
      '처음 시작하기',
      '내 마을로 들어가기',
    ])
  })

  it('routes first-time users to story onboarding and returning users to login', () => {
    expect(LANDING_ENTRY_OPTIONS.map((option) => option.to)).toEqual([
      '/story/onboarding',
      '/login',
    ])
  })
})
