import { describe, expect, it } from 'vitest'

import { getAdvancedModeCards, getStoryModeCard, HOME_MODE_GROUPS } from './homeModes'

describe('homeModes', () => {
  it('keeps story mode separate from advanced mode cards', () => {
    expect(getStoryModeCard().to).toBe('/story')
    expect(getAdvancedModeCards().map((mode) => mode.to)).toEqual(['/pet', '/mnist', '/rag'])
  })

  it('defines a child-first story group and an advanced group', () => {
    expect(HOME_MODE_GROUPS.map((group) => group.id)).toEqual(['story', 'advanced'])
    expect(HOME_MODE_GROUPS[0].title).toContain('스토리')
    expect(HOME_MODE_GROUPS[1].title).toContain('고급')
  })
})
