import { describe, expect, it } from 'vitest'

import { createDevAuthUser, isLocalDevAuthHost } from './devAuth'

describe('devAuth', () => {
  it('allows temporary auth only on local development hosts', () => {
    expect(isLocalDevAuthHost('localhost')).toBe(true)
    expect(isLocalDevAuthHost('127.0.0.1')).toBe(true)
    expect(isLocalDevAuthHost('example.com')).toBe(false)
  })

  it('creates a clearly marked temporary user', () => {
    expect(createDevAuthUser()).toEqual({
      userId: -1,
      nickname: '임시 사용자',
      selectedCharacter: {
        characterId: -1,
        name: '아이 안내자',
        imageUrl: '',
      },
    })
  })
})
