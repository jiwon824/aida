import { describe, expect, it } from 'vitest'

import { HOME_MODE_OPTIONS } from './homeModes'

describe('homeModes', () => {
  it('shows PET, MNIST, and RAG as learning places', () => {
    expect(HOME_MODE_OPTIONS.map((option) => option.id)).toEqual(['pet', 'mnist', 'rag'])
  })

  it('routes each learning place to its page', () => {
    expect(HOME_MODE_OPTIONS.map((option) => option.to)).toEqual(['/pet', '/mnist', '/rag?returnTo=home'])
  })

  it('uses place names for learning card titles', () => {
    expect(HOME_MODE_OPTIONS.map((option) => option.title)).toEqual(['동물 유치원', '우체국', '마을 사무소'])
  })

  it('explains what each learning place does', () => {
    expect(HOME_MODE_OPTIONS.map((option) => option.description)).toEqual([
      '동물 사진을 보고 고양이와 강아지를 구분하도록 AI를 가르쳐요.',
      '손글씨 숫자 카드를 모아 숫자를 읽는 AI를 훈련해요.',
      '문서를 살펴보고 근거를 찾아 답하는 AI를 배워요.',
    ])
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
