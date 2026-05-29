import { useEffect, useState } from 'react'

import envelopeIdleSrc from '@/assets/images/mnist/envelope-card-idle.webp'
import envelopeOpen1Src from '@/assets/images/mnist/envelope-open-1.webp'
import envelopeOpen2Src from '@/assets/images/mnist/envelope-open-2.webp'
import envelopeOpen3Src from '@/assets/images/mnist/envelope-open-3.webp'
import envelopeTorn1Src from '@/assets/images/mnist/envelope-torn-1.webp'
import envelopeTorn2Src from '@/assets/images/mnist/envelope-torn-2.webp'
import envelopeTorn3Src from '@/assets/images/mnist/envelope-torn-3.webp'

const OPEN_FRAMES = [envelopeOpen1Src, envelopeOpen2Src, envelopeOpen3Src]
const TORN_FRAMES = [envelopeTorn1Src, envelopeTorn2Src, envelopeTorn3Src]
const FRAME_MS = 120

export type MnistGameEnvelopePhase = 'falling' | 'opening' | 'torn'

type MnistGameEnvelopeProps = {
  id: string
  digit: number
  xPercent: number
  fallDurationMs: number
  phase: MnistGameEnvelopePhase
  onMiss: (id: string) => void
  onCleared: (id: string) => void
  registerRef: (id: string, element: HTMLDivElement | null) => void
}

export default function MnistGameEnvelope({
  id,
  digit,
  xPercent,
  fallDurationMs,
  phase,
  onMiss,
  onCleared,
  registerRef,
}: MnistGameEnvelopeProps) {
  const [frameIndex, setFrameIndex] = useState(0)

  // opening 또는 torn 단계에서 프레임 시퀀스 재생
  useEffect(() => {
    if (phase !== 'opening' && phase !== 'torn') return

    const frames = phase === 'opening' ? OPEN_FRAMES : TORN_FRAMES
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFrameIndex(0)
    const timers: ReturnType<typeof setTimeout>[] = []
    for (let i = 1; i < frames.length; i += 1) {
      timers.push(setTimeout(() => setFrameIndex(i), FRAME_MS * i))
    }
    timers.push(setTimeout(() => onCleared(id), FRAME_MS * frames.length + 80))
    return () => timers.forEach(clearTimeout)
  }, [phase, id, onCleared])

  const handleFallEnd = () => {
    if (phase === 'falling') {
      onMiss(id)
    }
  }

  let imgSrc = envelopeIdleSrc
  if (phase === 'opening') imgSrc = OPEN_FRAMES[frameIndex]
  else if (phase === 'torn') imgSrc = TORN_FRAMES[frameIndex]

  return (
    <div
      ref={(el) => registerRef(id, el)}
      className={`mnist-game-envelope mnist-game-envelope-${phase}`}
      style={{
        left: `${xPercent}%`,
        animationDuration: `${fallDurationMs}ms`,
      }}
      onAnimationEnd={handleFallEnd}
    >
      <img className="mnist-game-envelope-img" src={imgSrc} alt="" />
      {phase === 'falling' && (
        <span className="mnist-game-envelope-digit">{digit}</span>
      )}
    </div>
  )
}
