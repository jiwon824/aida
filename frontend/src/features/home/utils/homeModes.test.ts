import { describe, expect, it } from 'vitest'

import { HOME_MODE_OPTIONS } from './homeModes'

describe('homeModes', () => {
  it('shows PET, MNIST, and RAG as learning places', () => {
    expect(HOME_MODE_OPTIONS.map((option) => option.id)).toEqual(['pet', 'mnist', 'rag'])
  })

  it('routes each learning place to its page', () => {
    expect(HOME_MODE_OPTIONS.map((option) => option.to)).toEqual(['/pet', '/mnist', '/rag'])
  })

  it('uses activity labels instead of place names', () => {
    expect(HOME_MODE_OPTIONS.map((option) => option.title)).toEqual([
      '동물 사진 살피기',
      '손글씨 숫자 모으기',
      '주민 정보 찾기',
    ])
  })

  it('marks PET as the recommended first place', () => {
    expect(HOME_MODE_OPTIONS.find((option) => option.id === 'pet')?.tone).toBe('featured')
  })

  it('keeps home choices focused on a single activity label', () => {
    HOME_MODE_OPTIONS.forEach((option) => {
      expect(option).not.toHaveProperty('eyebrow')
      expect(option).not.toHaveProperty('description')
      expect(option).not.toHaveProperty('iconLabel')
    })
  })

  it('uses story place artwork instead of developer labels', () => {
    expect(HOME_MODE_OPTIONS.map((option) => option.iconSrc)).toEqual([
      expect.stringContaining('place-animal-shelter.png'),
      expect.stringContaining('place-post-office.png'),
      expect.stringContaining('place-town-office.png'),
    ])
  })
})
