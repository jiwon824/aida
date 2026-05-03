import { describe, expect, it } from 'vitest'

import { HOME_MODE_OPTIONS } from './homeModes'

describe('homeModes', () => {
  it('shows only two first-screen mode choices', () => {
    expect(HOME_MODE_OPTIONS.map((option) => option.id)).toEqual(['story', 'advanced'])
  })

  it('routes story mode to story and advanced mode to the first advanced lab', () => {
    expect(HOME_MODE_OPTIONS.map((option) => option.to)).toEqual(['/story', '/pet'])
  })
})
