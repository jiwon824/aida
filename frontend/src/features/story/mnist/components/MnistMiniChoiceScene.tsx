/* eslint-disable react-refresh/only-export-components */
import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'

import { useSFX } from '@/features/story/shared/hooks/useSFX'

export type MnistMiniChoiceId = 'diverse' | 'same-three' | 'pretty-only'

export const MNIST_MINI_CHOICE_COMPLETE_DELAY_MS = 420

type MnistMiniChoiceSceneProps = {
  predictedDigit?: number | null
  onComplete: (choiceId: MnistMiniChoiceId) => void
}

type MnistMiniChoiceOption = {
  id: MnistMiniChoiceId
  shortLabel: string
  samples: string[]
}

const OPTIONS: MnistMiniChoiceOption[] = [
  {
    id: 'diverse',
    shortLabel: '다양한 숫자 손글씨에 이름표를 맞게 붙인 카드',
    samples: ['3', '5', '9', '7', '1'],
  },
  {
    id: 'same-three',
    shortLabel: '3만 똑같은 모양으로 계속 쓴 카드',
    samples: ['3', '3', '3', '3', '3'],
  },
  {
    id: 'pretty-only',
    shortLabel: '예쁘게 쓴 숫자만 있는 카드',
    samples: ['3', '5', '7', '1', '9'],
  },
]

function getChoiceClassName(optionId: MnistMiniChoiceId, selectedId: MnistMiniChoiceId | null) {
  const classNames = ['story-mnist-choice-card', `choice-${optionId}`]

  if (selectedId === optionId) {
    classNames.push('is-selected')
  } else if (selectedId) {
    classNames.push('is-dimmed')
  }

  return classNames.join(' ')
}

function MnistMiniChoiceTitle() {
  return (
    <div className="story-mnist-mini-choice-question story-mnist-mini-choice-title">
      <svg
        className="story-mnist-mini-choice-title-bg"
        viewBox="0 0 778 172"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M777.775 86.0203C774.95 199.342 777.775 164.863 395.444 170.621C13.1118 176.379 -28.9503 167.007 13.1119 86.0203C55.1742 5.03393 28.5571 -2.69787 395.444 1.41991C762.33 5.5377 780.6 -27.3011 777.775 86.0203Z"
          fill="#fdf5df"
          stroke="#c8a050"
          strokeWidth="5"
        />
      </svg>
      <h2>어떤 숫자 카드를 보여줄까?</h2>
    </div>
  )
}

export function scheduleMnistMiniChoiceComplete(
  choiceId: MnistMiniChoiceId,
  onComplete: (choiceId: MnistMiniChoiceId) => void,
) {
  return setTimeout(
    () => onComplete(choiceId),
    MNIST_MINI_CHOICE_COMPLETE_DELAY_MS,
  )
}

export default function MnistMiniChoiceScene({ onComplete }: MnistMiniChoiceSceneProps) {
  const [selectedId, setSelectedId] = useState<MnistMiniChoiceId | null>(null)
  const { playSFX } = useSFX()

  useEffect(() => {
    const timer = window.setTimeout(() => {
      playSFX('mnist_choice_cards', false, 0.75, { stopAfterMs: 900 })
    }, 160)

    return () => window.clearTimeout(timer)
  }, [playSFX])

  const handleSelect = (id: MnistMiniChoiceId) => {
    if (selectedId) return
    setSelectedId(id)
    playSFX(id === 'diverse' ? 'success' : 'pop_wrong', false, 0.7)
    scheduleMnistMiniChoiceComplete(id, onComplete)
  }

  return (
    <section className="story-mnist-mini-choice-scene" aria-label="MNIST 숫자 카드 선택지">
      <MnistMiniChoiceTitle />

      <div className="story-mnist-choice-card-row" aria-label="숫자 카드 선택지">
        {OPTIONS.map((option, index) => (
          <button
            key={option.id}
            type="button"
            className={getChoiceClassName(option.id, selectedId)}
            style={{ '--choice-index': index } as CSSProperties}
            onClick={() => handleSelect(option.id)}
          >
            <span className="story-mnist-choice-card-back" />
            <span className="story-mnist-choice-card-front">
              <span className="story-mnist-choice-card-samples" aria-hidden="true">
                {option.samples.map((sample, sampleIndex) => (
                  <span key={`${option.id}-${sampleIndex}`} className={`sample-${sampleIndex + 1}`}>
                    {sample}
                  </span>
                ))}
              </span>
              <span className="story-mnist-choice-card-title">{option.shortLabel}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}
