import { describe, expect, it } from 'vitest'

import { getRagCharacterImage } from './ragCharacterImages'

describe('getRagCharacterImage', () => {
  it('falls back to the shared hoho idle asset for removed talking and sitting sprites', () => {
    expect(getRagCharacterImage('hoho', 'idle')).toContain('hoho-idle.webp')
    expect(getRagCharacterImage('hoho', 'talking')).toContain('hoho-idle.webp')
    expect(getRagCharacterImage('hoho', 'sitting')).toContain('hoho-idle.webp')
  })
})
