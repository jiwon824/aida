import { describe, expect, it } from 'vitest'

import { HOME_MODE_OPTIONS } from './homeModes'

describe('homeModes', () => {
  it('shows PET, MNIST, and RAG as learning places', () => {
    expect(HOME_MODE_OPTIONS.map((option) => option.id)).toEqual(['pet', 'mnist', 'rag'])
  })

  it('routes each learning place to its page', () => {
    expect(HOME_MODE_OPTIONS.map((option) => option.to)).toEqual(['/pet', '/mnist', '/rag'])
  })

  it('uses the same place names as the story map', () => {
    expect(HOME_MODE_OPTIONS.map((option) => option.title)).toEqual(['동물보호소', '우체국', '마을사무소'])
  })

  it('marks PET as the recommended first place', () => {
    expect(HOME_MODE_OPTIONS.find((option) => option.id === 'pet')?.tone).toBe('featured')
  })

  it('keeps home choices focused on a single place label', () => {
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
