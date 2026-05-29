import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'

import postOfficeBotPixelFail1Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_fail_1.webp'
import postOfficeBotPixelFail2Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_fail_2.webp'
import postOfficeBotPixelFail3Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_fail_3.webp'
import postOfficeBotPixelFail4Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_fail_4.webp'
import { useSFX } from '@/features/story/shared/hooks/useSFX'

type Props = {
  overlay?: boolean
  onComplete?: () => void
}

const FAIL_FRAMES = [
  postOfficeBotPixelFail1Src,
  postOfficeBotPixelFail2Src,
  postOfficeBotPixelFail3Src,
  postOfficeBotPixelFail4Src,
]

const LEARNED_THREES = [
  { font: 'LXGW WenKai Mono TC', rotate: 0 },
  { font: 'Yunji', rotate: -6 },
]

const UNUSUAL_THREE = { font: 'Ownglyph wiseelist', rotate: 14 }

export default function MnistWrongFeedbackScene({ overlay = false, onComplete }: Props) {
  const [phase, setPhase] = useState<'showing' | 'fail' | 'done'>(overlay ? 'fail' : 'showing')
  const { playSFX } = useSFX()

  useEffect(() => {
    if (overlay) return
    const t1 = setTimeout(() => {
      setPhase('fail')
      playSFX('pop_wrong', false, 0.8)
      playSFX('robot_squeak', false, 0.50)
    }, 1000)
    const t2 = setTimeout(() => setPhase('done'), 2400)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [overlay, playSFX])

  return (
    <section className={`story-mnist-wrong-feedback-scene${overlay ? ' is-overlay' : ''}`} aria-label="오답 피드백">
      <div className="story-mnist-wrong-cards">
        {LEARNED_THREES.map((item, i) => (
          <span
            key={i}
            className="story-mnist-wrong-card is-learned"
            style={{
              '--card-index': i,
              fontFamily: `'${item.font}', sans-serif`,
              transform: `rotate(${item.rotate}deg)`,
            } as CSSProperties}
            aria-hidden="true"
          >
            3
          </span>
        ))}

        <span
          className={`story-mnist-wrong-card is-unusual ${phase !== 'showing' ? 'is-unknown' : ''}`}
          style={{
            fontFamily: `'${UNUSUAL_THREE.font}', sans-serif`,
            transform: `rotate(${UNUSUAL_THREE.rotate}deg)`,
          } as CSSProperties}
          aria-hidden="true"
        >
          3
          <span className="story-mnist-wrong-card-question" aria-hidden="true">?</span>
        </span>
      </div>

      <div className="story-mnist-wrong-sprite-wrap">
        {phase !== 'showing' && (
          <div className="mnist-speech-bubble mnist-speech-bubble-center story-mnist-wrong-bubble">
            <strong>이런 3은... 처음 봐요!</strong>
          </div>
        )}
        <div
          className={`mnist-story-postoffice-sprite ${phase !== 'showing' ? 'is-fail' : 'is-idle'}`}
          aria-hidden="true"
        >
          {phase !== 'showing'
            ? FAIL_FRAMES.map((src, i) => (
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
                  src={postOfficeBotPixelFail1Src}
                  alt=""
                />
              )}
        </div>
      </div>

      {phase === 'done' && !overlay && (
        <button
          className="story-mnist-wrong-advance story-text-action"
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
