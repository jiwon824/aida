import { useState } from 'react'
import type { CSSProperties } from 'react'

type MnistMiniChoiceId = 'diverse' | 'same-three' | 'pretty-only'

type MnistMiniChoiceSceneProps = {
  selectedChoiceId?: MnistMiniChoiceId | null
  onComplete: () => void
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

const FEEDBACK_COPY: Record<MnistMiniChoiceId, { speaker: string; lines: string[] }> = {
  diverse: {
    speaker: '아이',
    lines: [
      '맞아.',
      '한 가지 모양만 보면, 처음 보는 손글씨에서는 또 헷갈릴 수 있어.',
      '같은 숫자도 여러 모습으로 써서 숫자 카드를 만들어보자.',
    ],
  },
  'same-three': {
    speaker: '아이',
    lines: [
      '3을 더 보여주는 건 도움이 될 수 있어.',
      '하지만 똑같은 3만 계속 보여주면, 다른 모양의 3을 만났을 때 또 헷갈릴 수 있어.',
      '같은 3도 여러 모습으로 써서 알려주는 게 좋아.',
    ],
  },
  'pretty-only': {
    speaker: '아이',
    lines: [
      '예쁘게 쓴 숫자는 알아보기 쉽지.',
      '하지만 편지 주소가 항상 예쁘게 쓰여 있지는 않아.',
      '워니: 맞아. 급하게 쓴 글씨도 있고, 삐뚤게 쓴 글씨도 있지.',
      '그래서 여러 모양의 숫자 카드를 보여주는 게 좋아.',
    ],
  },
}

const DIVERSITY_SAMPLES = ['0', '1', '2', '3', '3', '4', '5', '5', '6', '7', '8', '9']

function getChoiceClassName(optionId: MnistMiniChoiceId, selectedChoiceId: MnistMiniChoiceId | null) {
  const classNames = ['story-mnist-choice-card', `choice-${optionId}`]

  if (selectedChoiceId === optionId) {
    classNames.push('is-selected')
  } else if (selectedChoiceId) {
    classNames.push('is-dimmed')
  }

  if (selectedChoiceId && optionId === 'diverse') {
    classNames.push('is-recommended')
  }

  return classNames.join(' ')
}

export default function MnistMiniChoiceScene({
  selectedChoiceId: initialSelectedChoiceId = null,
  onComplete,
}: MnistMiniChoiceSceneProps) {
  const [selectedChoiceId, setSelectedChoiceId] = useState<MnistMiniChoiceId | null>(
    initialSelectedChoiceId,
  )
  const feedback = selectedChoiceId ? FEEDBACK_COPY[selectedChoiceId] : null

  return (
    <section className="story-mnist-mini-choice-scene" aria-label="MNIST 숫자 카드 선택지">
      <div className="story-mnist-mini-choice-question">
        <span>미니 선택지</span>
        <h2>어떤 숫자 카드가 도움이 될까?</h2>
        <p>우체국 AI가 3을 5로 헷갈렸어. 어떤 숫자 카드를 보여주면 도움이 될까?</p>
      </div>

      <div className="story-mnist-choice-card-row" aria-label="숫자 카드 선택지">
        {OPTIONS.map((option, index) => (
          <button
            key={option.id}
            type="button"
            className={getChoiceClassName(option.id, selectedChoiceId)}
            style={{ '--choice-index': index } as CSSProperties}
            onClick={() => setSelectedChoiceId(option.id)}
          >
            <span className="story-mnist-choice-card-back">POST</span>
            <span className="story-mnist-choice-card-front">
              <strong>{index + 1}</strong>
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

      {feedback ? (
        <div className={`story-mnist-choice-feedback feedback-${selectedChoiceId}`} role="status">
          <strong>{feedback.speaker}</strong>
          {feedback.lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
          <div className="story-mnist-choice-diversity-strip" aria-hidden="true">
            {DIVERSITY_SAMPLES.map((sample, index) => (
              <span key={`${sample}-${index}`} className={`variant-${(index % 4) + 1}`}>
                {sample}
              </span>
            ))}
          </div>
          <button className="story-text-action" type="button" onClick={onComplete}>
            숫자 카드 만들러 가기
          </button>
        </div>
      ) : null}
    </section>
  )
}
