import { describe, expect, it } from 'vitest'

import { resolveBgmTrack } from './bgm'

describe('bgm', () => {
  it('resolves the pet story bgm track', () => {
    expect(resolveBgmTrack('pet')).toEqual({
      key: 'pet',
      src: '/assets/audio/pet_bgm.mp3',
    })
  })
})
