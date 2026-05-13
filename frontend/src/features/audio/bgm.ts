export type BgmKey = 'pet' | 'mnist' | 'rag'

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
}

export function resolveBgmTrack(key: BgmKey): BgmTrack {
  return BGM_TRACKS[key]
}
