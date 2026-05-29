import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'

import postOfficeBotPixelIdle1Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_idle_1.webp'
import postOfficeBotPixelScan1Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_scan_1.webp'
import postOfficeBotPixelScan2Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_scan_2.webp'
import postOfficeBotPixelScan3Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_scan_3.webp'
import postOfficeBotPixelScan4Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_scan_4.webp'
import { useSFX } from '@/features/story/shared/hooks/useSFX'

type Props = {
  overlay?: boolean
  onComplete?: () => void
}

const SCAN_FRAMES = [
  postOfficeBotPixelScan1Src,
  postOfficeBotPixelScan2Src,
  postOfficeBotPixelScan3Src,
  postOfficeBotPixelScan4Src,
]

const ORBIT_ITEMS = [
  { digit: '0', font: 'HakgyoansimNalgae' },
  { digit: '1', font: 'Ownglyph wiseelist' },
  { digit: '2', font: 'LXGW WenKai Mono TC' },
  { digit: '3', font: 'Yunji' },
  { digit: '4', font: 'HakgyoansimNalgae' },
  { digit: '5', font: 'Ownglyph wiseelist' },
  { digit: '6', font: 'LXGW WenKai Mono TC' },
  { digit: '7', font: 'Yunji' },
  { digit: '8', font: 'HakgyoansimNalgae' },
  { digit: '9', font: 'Ownglyph wiseelist' },
]

export default function MnistCorrectFeedbackScene({ overlay = false, onComplete }: Props) {
  const [phase, setPhase] = useState<'scanning' | 'done'>(overlay ? 'done' : 'scanning')
  const { playSFX } = useSFX()

  useEffect(() => {
    if (overlay) return
    playSFX('robot_blink', false, 0.7)
    const timer = setTimeout(() => {
      setPhase('done')
      playSFX('robot_squeak', false, 0.50)
      playSFX('twinkle', false, 0.8)
    }, 2600)
    return () => clearTimeout(timer)
  }, [overlay, playSFX])

  return (
    <section className={`story-mnist-correct-feedback-scene${overlay ? ' is-overlay' : ''}`} aria-label="정답 피드백" style={overlay ? { pointerEvents: 'none' } : undefined}>
      <div className="story-mnist-correct-orbit-stage">
        <div className="story-mnist-correct-orbit-ring" aria-hidden="true">
          {ORBIT_ITEMS.map((item, i) => (
            <span
              key={item.digit}
              className="story-mnist-correct-orbit-digit"
              style={{ '--i': i, fontFamily: `'${item.font}', sans-serif` } as CSSProperties}
            >
              {item.digit}
            </span>
          ))}
        </div>

        <div className="story-mnist-correct-sprite-wrap">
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
        </div>
      </div>

      <div className={`mnist-speech-bubble mnist-speech-bubble-center story-mnist-correct-bubble ${phase === 'scanning' ? 'is-scanning' : ''}`}>
        <strong>
          {phase === 'scanning'
            ? '오, 숫자가 이렇게 다양한 모양이군요...'
            : '이제 숫자를 더 잘 알 것 같아요!'}
        </strong>
      </div>

      {phase === 'done' && !overlay && (
        <button
          className="story-mnist-correct-advance story-text-action"
          type="button"
          onClick={() => {
            playSFX('click', false, 0.5)
            onComplete?.()
          }}
        >
          다음
        </button>
      )}
    </section>
  )
}
