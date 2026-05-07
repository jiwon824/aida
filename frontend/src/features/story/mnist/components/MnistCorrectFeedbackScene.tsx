import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'

import postOfficeBotPixelIdle1Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_idle_1.webp'
import postOfficeBotPixelScan1Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_scan_1.webp'
import postOfficeBotPixelScan2Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_scan_2.webp'
import postOfficeBotPixelScan3Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_scan_3.webp'
import postOfficeBotPixelScan4Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_scan_4.webp'

type Props = {
  onComplete: () => void
}

const SCAN_FRAMES = [
  postOfficeBotPixelScan1Src,
  postOfficeBotPixelScan2Src,
  postOfficeBotPixelScan3Src,
  postOfficeBotPixelScan4Src,
]

const DIVERSE_SAMPLES = [
  { digit: '3', variant: 1 },
  { digit: '3', variant: 2 },
  { digit: '3', variant: 3 },
  { digit: '5', variant: 1 },
  { digit: '0', variant: 1 },
]

export default function MnistCorrectFeedbackScene({ onComplete }: Props) {
  const [phase, setPhase] = useState<'scanning' | 'done'>('scanning')

  useEffect(() => {
    const timer = setTimeout(() => setPhase('done'), 2400)
    return () => clearTimeout(timer)
  }, [])

  return (
    <section className="story-mnist-correct-feedback-scene" aria-label="정답 피드백">
      <div className="story-mnist-correct-main">
        <div className="mnist-story-postoffice-ai">
          <div
            className={`mnist-story-postoffice-sprite ${phase === 'scanning' ? 'is-scanning' : 'is-idle'}`}
            aria-hidden="true"
          >
            {phase === 'scanning'
              ? SCAN_FRAMES.map((src, i) => (
                  <img
                    key={src}
                    className={`mnist-story-postoffice-sprite-frame frame-${i + 1}`}
                    src={src}
                    alt=""
                  />
                ))
              : (
                  <img
                    className="mnist-story-postoffice-sprite-frame frame-1"
                    src={postOfficeBotPixelIdle1Src}
                    alt=""
                  />
                )}
          </div>
          <div className={`mnist-story-postoffice-bubble ${phase === 'scanning' ? 'is-scanning' : ''}`}>
            <strong>
              {phase === 'scanning'
                ? '오, 3이 이렇게 다양한 모양이군요...'
                : '이제 3을 더 잘 알 것 같아요!'}
            </strong>
          </div>
        </div>

        <div className="story-mnist-correct-samples" aria-hidden="true">
          {DIVERSE_SAMPLES.map((sample, i) => (
            <span
              key={i}
              className={`correct-sample-${sample.variant}`}
              style={{ '--sample-index': i } as CSSProperties}
            >
              {sample.digit}
            </span>
          ))}
        </div>
      </div>

      {phase === 'done' && (
        <button
          className="story-mnist-correct-advance story-text-action"
          type="button"
          onClick={onComplete}
        >
          다음
        </button>
      )}
    </section>
  )
}
