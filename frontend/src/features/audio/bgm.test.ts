import { describe, expect, it } from 'vitest'

import { resolveBgmTrack } from './bgm'

describe('bgm', () => {
  it('resolves the pet story bgm track', () => {
    expect(resolveBgmTrack('pet')).toEqual({
      key: 'pet',
      src: '/assets/audio/pet_bgm.mp3',
    })
  })

  it('resolves the mnist story bgm track', () => {
    expect(resolveBgmTrack('mnist')).toEqual({
      key: 'mnist',
      src: '/assets/audio/mnist_bgm.mp3',
    })
  })

  it('resolves the rag story bgm track', () => {
    expect(resolveBgmTrack('rag')).toEqual({
      key: 'rag',
      src: '/assets/audio/rag_bgm.mp3',
    })
  })

  it('resolves the onboarding intro bgm tracks', () => {
    expect(resolveBgmTrack('intro1')).toEqual({
      key: 'intro1',
      src: '/assets/audio/intro_1_bgm.mp3',
    })
    expect(resolveBgmTrack('intro2')).toEqual({
      key: 'intro2',
      src: '/assets/audio/intro_2_bgm.mp3',
    })
  })
})
