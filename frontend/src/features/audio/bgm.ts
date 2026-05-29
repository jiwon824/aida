export type BgmKey = 'pet' | 'mnist' | 'rag' | 'intro1' | 'intro2'

export type BgmTrack = {
  key: BgmKey
  src: string
}

const BGM_TRACKS: Record<BgmKey, BgmTrack> = {
  pet: {
    key: 'pet',
    src: '/assets/audio/pet_bgm.mp3',
  },
  mnist: {
    key: 'mnist',
    src: '/assets/audio/mnist_bgm.mp3',
  },
  rag: {
    key: 'rag',
    src: '/assets/audio/rag_bgm.mp3',
  },
  intro1: {
    key: 'intro1',
    src: '/assets/audio/intro_1_bgm.mp3',
  },
  intro2: {
    key: 'intro2',
    src: '/assets/audio/intro_2_bgm.mp3',
  },
}

export function resolveBgmTrack(key: BgmKey): BgmTrack {
  return BGM_TRACKS[key]
}
