import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

import { resolveBgmTrack, type BgmKey, type BgmTrack } from './bgm'

type BgmContextValue = {
  play: (key: BgmKey) => void
  stop: (key: BgmKey) => void
  muted: boolean
  volume: number
  setMuted: (muted: boolean) => void
  setVolume: (volume: number) => void
  toggleMuted: () => void
}

const BgmContext = createContext<BgmContextValue | null>(null)

export function BgmProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [activeTrack, setActiveTrack] = useState<BgmTrack | null>(null)
  const [muted, setMuted] = useState(false)
  const [volume, setVolumeState] = useState(0.6)

  const play = useCallback((key: BgmKey) => {
    setActiveTrack(resolveBgmTrack(key))
  }, [])

  const stop = useCallback((key: BgmKey) => {
    setActiveTrack((currentTrack) => (currentTrack?.key === key ? null : currentTrack))
  }, [])

  const setVolume = useCallback((nextVolume: number) => {
    setVolumeState(Math.min(1, Math.max(0, nextVolume)))
  }, [])

  const toggleMuted = useCallback(() => {
    setMuted((currentMuted) => !currentMuted)
  }, [])

  const value = useMemo(
    () => ({ play, stop, muted, volume, setMuted, setVolume, toggleMuted }),
    [muted, play, setVolume, stop, toggleMuted, volume],
  )

  useEffect(() => {
    if (!activeTrack || !audioRef.current) return

    audioRef.current.volume = volume
    audioRef.current.muted = muted

    const playResult = audioRef.current.play()
    if (playResult) {
      void playResult.catch(() => undefined)
    }
  }, [activeTrack, muted, volume])

  useEffect(() => {
    if (!audioRef.current) return

    audioRef.current.volume = volume
    audioRef.current.muted = muted
  }, [muted, volume])

  return (
    <BgmContext.Provider value={value}>
      {activeTrack ? <audio ref={audioRef} src={activeTrack.src} autoPlay loop /> : null}
      {children}
    </BgmContext.Provider>
  )
}

export function useBgm(key: BgmKey) {
  const bgm = useContext(BgmContext)

  if (!bgm) {
    throw new Error('useBgm must be used within BgmProvider.')
  }

  useEffect(() => {
    bgm.play(key)
    return () => bgm.stop(key)
  }, [bgm, key])
}

export function useBgmControls() {
  const bgm = useContext(BgmContext)

  if (!bgm) {
    throw new Error('useBgmControls must be used within BgmProvider.')
  }

  return {
    muted: bgm.muted,
    volume: bgm.volume,
    setMuted: bgm.setMuted,
    setVolume: bgm.setVolume,
    toggleMuted: bgm.toggleMuted,
  }
}
