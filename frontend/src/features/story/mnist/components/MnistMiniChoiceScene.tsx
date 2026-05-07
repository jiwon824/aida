import { useState } from 'react'
import type { CSSProperties } from 'react'

export type MnistMiniChoiceId = 'diverse' | 'same-three' | 'pretty-only'

type MnistMiniChoiceSceneProps = {
  predictedDigit?: number | null
  onComplete: (choiceId: MnistMiniChoiceId) => void
}

type MnistMiniChoiceOption = {
  id: MnistMiniChoiceId
  label: string
  shortLabel: string
  samples: string[]
}

const OPTIONS: MnistMiniChoiceOption[] = [
  {
    id: 'diverse',
    label: '숫자를 조금씩 다른 모양으로 쓰고, 이름표를 맞게 붙인다.',
    shortLabel: '여러 모양 + 맞는 이름표',
    samples: ['3', '3', '5', '0', '9'],
  },
  {
    id: 'same-three',
    label: '3만 똑같은 모양으로 계속 쓴다.',
    shortLabel: '똑같은 3 반복',
    samples: ['3', '3', '3', '3', '3'],
  },
  {
    id: 'pretty-only',
    label: '가장 예쁘게 쓴 숫자만 보여준다.',
    shortLabel: '예쁜 숫자만',
    samples: ['3', '5', '7'],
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

export default function MnistMiniChoiceScene({
  predictedDigit = null,
  onComplete,
}: MnistMiniChoiceSceneProps) {
  const [selectedId, setSelectedId] = useState<MnistMiniChoiceId | null>(null)
  const confusedDigit = typeof predictedDigit === 'number' && predictedDigit !== 3 ? predictedDigit : 5

  const handleSelect = (id: MnistMiniChoiceId) => {
    if (selectedId) return
    setSelectedId(id)
    setTimeout(() => onComplete(id), 420)
  }

  return (
    <section className="story-mnist-mini-choice-scene" aria-label="MNIST 숫자 카드 선택지">
      <div className="story-mnist-mini-choice-question">
        <h2>어떤 숫자 카드를 보여줄까?</h2>
        <p>우체국 AI가 3을 {confusedDigit}로 헷갈렸어.</p>
      </div>

      <div className="story-mnist-choice-card-row" aria-label="숫자 카드 선택지">
        {OPTIONS.map((option, index) => (
          <button
            key={option.id}
            type="button"
            className={getChoiceClassName(option.id, selectedId)}
            style={{ '--choice-index': index } as CSSProperties}
            onClick={() => handleSelect(option.id)}
          >
            <span className="story-mnist-choice-card-back">POST</span>
            <span className="story-mnist-choice-card-front">
              <span className="story-mnist-choice-card-samples" aria-hidden="true">
                {option.samples.map((sample, sampleIndex) => (
                  <span key={`${option.id}-${sampleIndex}`} className={`sample-${sampleIndex + 1}`}>
                    {sample}
                  </span>
                ))}
              </span>
              <span className="story-mnist-choice-card-title">{option.shortLabel}</span>
              <span className="story-mnist-choice-card-copy">{option.label}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}
