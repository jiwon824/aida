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
const BGM_CROSSFADE_MS = 700
const BGM_CROSSFADE_STEP_MS = 50
const BGM_STOP_GRACE_MS = 160

function shouldCrossfadeBgmTransition(currentKey: BgmKey | undefined, nextKey: BgmKey) {
  if (currentKey === 'intro2' && nextKey === 'pet') return true
  return false
}

function shouldDelayBgmStop(key: BgmKey) {
  return key === 'intro2'
}

export function BgmProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const outgoingAudioRef = useRef<HTMLAudioElement | null>(null)
  const activeTrackRef = useRef<BgmTrack | null>(null)
  const volumeRef = useRef(0.3)
  const pendingIntroStopTimerRef = useRef<number | null>(null)
  const activeFadeTimerRef = useRef<number | null>(null)
  const outgoingFadeTimerRef = useRef<number | null>(null)
  const shouldFadeInActiveTrackRef = useRef(false)
  const [activeTrack, setActiveTrack] = useState<BgmTrack | null>(null)
  const [outgoingTrack, setOutgoingTrack] = useState<BgmTrack | null>(null)
  const [muted, setMuted] = useState(false)
  const [volume, setVolumeState] = useState(0.3)

  const play = useCallback((key: BgmKey) => {
    const nextTrack = resolveBgmTrack(key)
    const currentTrack = activeTrackRef.current
    const shouldCrossfade = shouldCrossfadeBgmTransition(currentTrack?.key, nextTrack.key)

    if (pendingIntroStopTimerRef.current !== null) {
      window.clearTimeout(pendingIntroStopTimerRef.current)
      pendingIntroStopTimerRef.current = null
    }

    shouldFadeInActiveTrackRef.current = shouldCrossfade
    if (shouldCrossfade && currentTrack) setOutgoingTrack(currentTrack)
    setActiveTrack(nextTrack)
  }, [])

  const stop = useCallback((key: BgmKey) => {
    if (shouldDelayBgmStop(key) && activeTrackRef.current?.key === key) {
      if (pendingIntroStopTimerRef.current !== null) {
        window.clearTimeout(pendingIntroStopTimerRef.current)
      }

      pendingIntroStopTimerRef.current = window.setTimeout(() => {
        pendingIntroStopTimerRef.current = null
        setActiveTrack((currentTrack) => (currentTrack?.key === key ? null : currentTrack))
      }, BGM_STOP_GRACE_MS)
      return
    }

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

    const shouldFadeIn = shouldFadeInActiveTrackRef.current
    shouldFadeInActiveTrackRef.current = false

    if (activeFadeTimerRef.current !== null) {
      window.clearInterval(activeFadeTimerRef.current)
      activeFadeTimerRef.current = null
    }

    audioRef.current.volume = shouldFadeIn ? 0 : volume
    audioRef.current.muted = muted

    const playResult = audioRef.current.play()
    if (playResult) {
      void playResult.catch(() => undefined)
    }

    if (!shouldFadeIn) return

    const fadeSteps = Math.max(1, BGM_CROSSFADE_MS / BGM_CROSSFADE_STEP_MS)
    let currentStep = 0

    activeFadeTimerRef.current = window.setInterval(() => {
      if (!audioRef.current) return

      currentStep += 1
      const progress = Math.min(1, currentStep / fadeSteps)
      audioRef.current.volume = volumeRef.current * progress

      if (progress >= 1 && activeFadeTimerRef.current !== null) {
        window.clearInterval(activeFadeTimerRef.current)
        activeFadeTimerRef.current = null
      }
    }, BGM_CROSSFADE_STEP_MS)
  }, [activeTrack, muted, volume])

  useEffect(() => {
    if (!audioRef.current) return

    volumeRef.current = volume
    if (!activeFadeTimerRef.current) audioRef.current.volume = volume
    audioRef.current.muted = muted
    if (outgoingAudioRef.current) {
      outgoingAudioRef.current.muted = muted
    }
  }, [muted, volume])

  useEffect(() => {
    activeTrackRef.current = activeTrack
  }, [activeTrack])

  useEffect(() => {
    if (!outgoingTrack || !outgoingAudioRef.current) return

    if (outgoingFadeTimerRef.current !== null) {
      window.clearInterval(outgoingFadeTimerRef.current)
      outgoingFadeTimerRef.current = null
    }

    const outgoingAudio = outgoingAudioRef.current
    const fadeSteps = Math.max(1, BGM_CROSSFADE_MS / BGM_CROSSFADE_STEP_MS)
    const startVolume = volumeRef.current
    let currentStep = 0

    outgoingAudio.volume = startVolume
    outgoingAudio.muted = muted

    const playResult = outgoingAudio.play()
    if (playResult) {
      void playResult.catch(() => undefined)
    }

    outgoingFadeTimerRef.current = window.setInterval(() => {
      currentStep += 1
      const progress = Math.min(1, currentStep / fadeSteps)
      outgoingAudio.volume = startVolume * (1 - progress)

      if (progress >= 1 && outgoingFadeTimerRef.current !== null) {
        window.clearInterval(outgoingFadeTimerRef.current)
        outgoingFadeTimerRef.current = null
        outgoingAudio.pause()
        setOutgoingTrack(null)
      }
    }, BGM_CROSSFADE_STEP_MS)
  }, [muted, outgoingTrack])

  useEffect(() => {
    return () => {
      if (pendingIntroStopTimerRef.current !== null) {
        window.clearTimeout(pendingIntroStopTimerRef.current)
      }
      if (activeFadeTimerRef.current !== null) {
        window.clearInterval(activeFadeTimerRef.current)
      }
      if (outgoingFadeTimerRef.current !== null) {
        window.clearInterval(outgoingFadeTimerRef.current)
      }
    }
  }, [])

  return (
    <BgmContext.Provider value={value}>
      {outgoingTrack ? <audio ref={outgoingAudioRef} src={outgoingTrack.src} loop /> : null}
      {activeTrack ? <audio ref={audioRef} src={activeTrack.src} autoPlay loop /> : null}
      {children}
    </BgmContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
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

// eslint-disable-next-line react-refresh/only-export-components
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
