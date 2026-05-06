import { describe, expect, it } from 'vitest'

import { HOME_MODE_OPTIONS } from './homeModes'

describe('homeModes', () => {
  it('shows story and two experiment rooms in the learning hub', () => {
    expect(HOME_MODE_OPTIONS.map((option) => option.title)).toEqual([
      '마을 이야기',
      '동물 친구 실험실',
      '숫자 탐험 실험실',
    ])
  })

  it('routes each hub card to its dedicated page', () => {
    expect(HOME_MODE_OPTIONS.map((option) => option.to)).toEqual(['/story', '/pet', '/mnist'])
  })
})
