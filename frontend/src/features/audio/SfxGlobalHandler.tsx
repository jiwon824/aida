import { useEffect, useRef } from 'react'

import { markGlobalClickPlayed, shouldPlayGlobalClick } from './sfxClickDedup'
import { useSfxControls } from './SfxProvider'

const CLICK_SRC = '/assets/audio/sfx_click.mp3'
const HOVER_SRC = '/assets/audio/sfx_hover.mp3'
const CLICK_VOLUME = 0.4
const HOVER_VOLUME = 0.18

export default function SfxGlobalHandler() {
  const { sfxMuted, sfxVolume } = useSfxControls()
  const sfxMutedRef = useRef(sfxMuted)
  const sfxVolumeRef = useRef(sfxVolume)

  useEffect(() => { sfxMutedRef.current = sfxMuted }, [sfxMuted])
  useEffect(() => { sfxVolumeRef.current = sfxVolume }, [sfxVolume])

  useEffect(() => {
    const play = (src: string, baseVolume: number) => {
      if (sfxMutedRef.current) return
      const audio = new Audio(src)
      audio.volume = Math.min(1, baseVolume * sfxVolumeRef.current * 2)
      audio.play().catch(() => {})
    }

    // 모든 버튼 클릭 — React synthetic 이벤트(root div)보다 늦게 document에서 잡아서
    // 컴포넌트가 이미 playSFX('click') 호출했다면 dedup으로 스킵
    const handleClick = (event: MouseEvent) => {
      const button = (event.target as HTMLElement).closest('button')
      if (!button || button.disabled) return
      if (!shouldPlayGlobalClick()) return
      markGlobalClickPlayed()
      play(CLICK_SRC, CLICK_VOLUME)
    }

    // mouseenter는 버블링 안 되므로 캡처 단계 사용
    const handleMouseEnter = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      if (target.tagName !== 'BUTTON') return
      if ((target as HTMLButtonElement).disabled) return
      play(HOVER_SRC, HOVER_VOLUME)
    }

    document.addEventListener('click', handleClick)
    document.addEventListener('mouseenter', handleMouseEnter, true)

    return () => {
      document.removeEventListener('click', handleClick)
      document.removeEventListener('mouseenter', handleMouseEnter, true)
    }
  }, [])

  return null
}
