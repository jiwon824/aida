import { describe, expect, it } from 'vitest'

import { shouldShowBgmControl } from './bgmControlVisibility'

describe('bgmControlVisibility', () => {
  it('hides bgm controls on auth pages', () => {
    expect(shouldShowBgmControl('/login')).toBe(false)
    expect(shouldShowBgmControl('/signup')).toBe(false)
  })

  it('shows bgm controls outside auth pages', () => {
    expect(shouldShowBgmControl('/')).toBe(true)
    expect(shouldShowBgmControl('/story/mnist')).toBe(true)
    expect(shouldShowBgmControl('/rag')).toBe(true)
  })
})
