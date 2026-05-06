import { describe, expect, it } from 'vitest'

import { HOME_MODE_OPTIONS } from './homeModes'

describe('homeModes', () => {
  it('shows PET, MNIST, and RAG as learning places', () => {
    expect(HOME_MODE_OPTIONS.map((option) => option.id)).toEqual(['pet', 'mnist', 'rag'])
  })

  it('routes each learning place to its page', () => {
    expect(HOME_MODE_OPTIONS.map((option) => option.to)).toEqual(['/pet', '/mnist', '/rag'])
  })

  it('uses place names for learning card titles', () => {
    expect(HOME_MODE_OPTIONS.map((option) => option.title)).toEqual([
      '동물 보호소',
      '우체국',
      '마을사무소',
    ])
  })

  it('keeps learning cards free of description copy', () => {
    HOME_MODE_OPTIONS.forEach((option) => {
      expect(option).not.toHaveProperty('description')
    })
  })

  it('marks PET as the recommended first place', () => {
    expect(HOME_MODE_OPTIONS.find((option) => option.id === 'pet')?.tone).toBe('featured')
  })

  it('keeps home choices free of developer labels', () => {
    HOME_MODE_OPTIONS.forEach((option) => {
      expect(option).not.toHaveProperty('eyebrow')
      expect(option).not.toHaveProperty('iconLabel')
    })
  })

  it('uses story place artwork instead of developer labels', () => {
    expect(HOME_MODE_OPTIONS.map((option) => option.iconSrc)).toEqual([
      expect.stringContaining('place-animal-shelter.webp'),
      expect.stringContaining('place-post-office.webp'),
      expect.stringContaining('place-town-office.webp'),
    ])
  })
})
