import { useCallback, useEffect, useRef } from 'react'

import { useSfxControls } from '@/features/audio/SfxProvider'

export type StoryTtsConfig = {
  src: string
  volume?: number
  playbackRate?: number
}

function stopAudio(audio: HTMLAudioElement | null) {
  if (!audio) return

  audio.pause()
  audio.currentTime = 0
}

export function useStoryTTS() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const ttsBaseVolumeRef = useRef(1)
  const { sfxMuted, sfxVolume } = useSfxControls()
  const sfxMutedRef = useRef(sfxMuted)
  const sfxVolumeRef = useRef(sfxVolume)

  useEffect(() => { sfxMutedRef.current = sfxMuted }, [sfxMuted])
  useEffect(() => { sfxVolumeRef.current = sfxVolume }, [sfxVolume])
  useEffect(() => {
    if (!audioRef.current) return

    audioRef.current.volume = ttsBaseVolumeRef.current * sfxVolume
  }, [sfxVolume])
  useEffect(() => {
    if (!audioRef.current) return

    audioRef.current.muted = sfxMuted
  }, [sfxMuted])

  const stopStoryTTS = useCallback(() => {
    stopAudio(audioRef.current)
    audioRef.current = null
  }, [])

  const playStoryTTS = useCallback((config: StoryTtsConfig | null) => {
    stopStoryTTS()

    if (!config || sfxMutedRef.current) return null

    const audio = new Audio(config.src)
    ttsBaseVolumeRef.current = config.volume ?? 1
    audio.preload = 'auto'
    audio.volume = ttsBaseVolumeRef.current * sfxVolumeRef.current
    audio.muted = sfxMutedRef.current
    audio.playbackRate = config.playbackRate ?? 1
    audioRef.current = audio

    void audio.play().catch(() => undefined)

    return audio
  }, [stopStoryTTS])

  useEffect(() => stopStoryTTS, [stopStoryTTS])

  return { playStoryTTS, stopStoryTTS }
}
