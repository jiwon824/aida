import { useEffect, useRef, useState } from 'react'

type RagTypewriterTextProps = {
  text: string
  className?: string
  speed?: number
  completeDelay?: number
  onComplete?: () => void
}

export default function RagTypewriterText({
  text,
  className,
  speed = 35,
  completeDelay = 450,
  onComplete,
}: RagTypewriterTextProps) {
  const [displayedText, setDisplayedText] = useState(() => (
    typeof window === 'undefined' ? text : ''
  ))
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    setDisplayedText('')

    let index = 0
    let completeTimer: ReturnType<typeof setTimeout> | undefined

    const timer = setInterval(() => {
      index += 1
      setDisplayedText(text.slice(0, index))

      if (index >= text.length) {
        clearInterval(timer)
        completeTimer = setTimeout(() => onCompleteRef.current?.(), completeDelay)
      }
    }, speed)

    return () => {
      clearInterval(timer)
      if (completeTimer) clearTimeout(completeTimer)
    }
  }, [completeDelay, speed, text])

  return (
    <p className={className}>
      {displayedText}
    </p>
  )
}
