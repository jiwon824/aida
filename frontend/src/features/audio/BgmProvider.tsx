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
}

const BgmContext = createContext<BgmContextValue | null>(null)

export function BgmProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [activeTrack, setActiveTrack] = useState<BgmTrack | null>(null)

  const play = useCallback((key: BgmKey) => {
    setActiveTrack(resolveBgmTrack(key))
  }, [])

  const stop = useCallback((key: BgmKey) => {
    setActiveTrack((currentTrack) => (currentTrack?.key === key ? null : currentTrack))
  }, [])

  const value = useMemo(() => ({ play, stop }), [play, stop])

  useEffect(() => {
    if (!activeTrack || !audioRef.current) return

    const playResult = audioRef.current.play()
    if (playResult) {
      void playResult.catch(() => undefined)
    }
  }, [activeTrack])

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
