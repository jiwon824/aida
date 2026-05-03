import { describe, expect, it } from 'vitest'

import { getGuideToneLabel, GUIDE_CHARACTER } from './guideTypes'

describe('guideTypes', () => {
  it('uses only the child AI character for advanced mode guidance', () => {
    expect(GUIDE_CHARACTER.id).toBe('child-ai')
    expect(GUIDE_CHARACTER.name).toContain('아이')
  })

  it('labels guide tones for mission and feedback states', () => {
    expect(getGuideToneLabel('mission')).toBe('미션')
    expect(getGuideToneLabel('success')).toBe('성공')
    expect(getGuideToneLabel('hint')).toBe('힌트')
  })
})
