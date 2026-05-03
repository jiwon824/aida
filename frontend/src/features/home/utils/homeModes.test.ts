import { describe, expect, it } from 'vitest'

import { HOME_MODE_OPTIONS } from './homeModes'

describe('homeModes', () => {
  it('shows only two first-screen action choices', () => {
    expect(HOME_MODE_OPTIONS.map((option) => option.title)).toEqual([
      '이야기로 배울래',
      '직접 실험할래',
    ])
  })

  it('routes story mode to story and advanced mode to the first advanced lab', () => {
    expect(HOME_MODE_OPTIONS.map((option) => option.to)).toEqual(['/story', '/pet'])
  })
})
