export type BgmKey = 'pet'

export type BgmTrack = {
  key: BgmKey
  src: string
}

const BGM_TRACKS: Record<BgmKey, BgmTrack> = {
  pet: {
    key: 'pet',
    src: '/assets/audio/pet_bgm.mp3',
  },
}

export function resolveBgmTrack(key: BgmKey): BgmTrack {
  return BGM_TRACKS[key]
}
