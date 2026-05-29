import { useEffect, useRef, useState } from 'react'

import { useSFX } from '@/features/story/shared/hooks/useSFX'

type RagTypewriterTextProps = {
  text: string
  className?: string
  highlightText?: string
  highlightClassName?: string
  speed?: number
  completeDelay?: number
  onComplete?: () => void
}

export default function RagTypewriterText({
  text,
  className,
  highlightText,
  highlightClassName,
  speed = 35,
  completeDelay = 450,
  onComplete,
}: RagTypewriterTextProps) {
  const [displayedText, setDisplayedText] = useState(() => (
    typeof window === 'undefined' ? text : ''
  ))
  const onCompleteRef = useRef(onComplete)
  const { playSFX, stopSFX } = useSFX()
  const playSFXRef = useRef(playSFX)
  const stopSFXRef = useRef(stopSFX)

  useEffect(() => { onCompleteRef.current = onComplete }, [onComplete])
  useEffect(() => { playSFXRef.current = playSFX }, [playSFX])
  useEffect(() => { stopSFXRef.current = stopSFX }, [stopSFX])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDisplayedText('')

    let index = 0
    let completeTimer: ReturnType<typeof setTimeout> | undefined

    // 타이핑 시작 시 키보드 소리 루프 재생
    playSFXRef.current('keyboard_typing', true, 0.35)

    const timer = setInterval(() => {
      index += 1
      setDisplayedText(text.slice(0, index))

      if (index >= text.length) {
        clearInterval(timer)
        stopSFXRef.current('keyboard_typing')
        completeTimer = setTimeout(() => onCompleteRef.current?.(), completeDelay)
      }
    }, speed)

    return () => {
      clearInterval(timer)
      if (completeTimer) clearTimeout(completeTimer)
      stopSFXRef.current('keyboard_typing')
    }
  }, [completeDelay, speed, text])

  if (!highlightText) {
    return (
      <p className={className}>
        {displayedText}
      </p>
    )
  }

  const highlightStart = text.indexOf(highlightText)
  const highlightEnd = highlightStart + highlightText.length

  if (highlightStart < 0) {
    return (
      <p className={className}>
        {displayedText}
      </p>
    )
  }

  const displayedLength = displayedText.length
  const beforeText = text.slice(0, Math.min(displayedLength, highlightStart))
  const highlightedText = displayedLength > highlightStart
    ? text.slice(highlightStart, Math.min(displayedLength, highlightEnd))
    : ''
  const afterText = displayedLength > highlightEnd
    ? text.slice(highlightEnd, displayedLength)
    : ''

  return (
    <p className={className}>
      {beforeText}
      {highlightedText ? <span className={highlightClassName}>{highlightedText}</span> : null}
      {afterText}
    </p>
  )
}
