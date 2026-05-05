import { useMemo, useState } from 'react'

import {
  createInitialMnistStoryExperienceState,
  getMnistStoryExperienceStepContent,
  getNextMnistStoryExperienceStep,
  type MnistStoryExperienceStep,
} from '../utils/mnistStoryExperience'

import './MnistStoryExperience.css'

type MnistStoryExperienceProps = {
  onComplete?: () => void
}

function isCardCollectionStep(step: MnistStoryExperienceStep) {
  return step === 'collect-cards'
}

function isResultStep(step: MnistStoryExperienceStep) {
  return step === 'baseline-result' || step === 'retest-result'
}

export default function MnistStoryExperience({ onComplete }: MnistStoryExperienceProps) {
  const [state, setState] = useState(createInitialMnistStoryExperienceState)
  const content = getMnistStoryExperienceStepContent(state.step)
  const cardSlots = useMemo(
    () => Array.from({ length: state.requiredCount }, (_, index) => index < state.collectedCount),
    [state.collectedCount, state.requiredCount],
  )

  const advance = () => {
    if (state.step === 'complete') {
      onComplete?.()
      return
    }

    if (isCardCollectionStep(state.step) && state.collectedCount < state.requiredCount) {
      setState((previous) => ({
        ...previous,
        collectedCount: previous.collectedCount + 1,
      }))
      return
    }

    const nextStep = getNextMnistStoryExperienceStep(state.step)
    setState((previous) => ({
      ...previous,
      step: nextStep,
    }))

    if (nextStep === 'complete') {
      onComplete?.()
    }
  }

  return (
    <section className="mnist-story-experience" aria-label="우체국 숫자 카드 체험">
      <div className="mnist-story-workspace">
        <div className="mnist-story-target">
          <span>이번 숫자</span>
          <strong>{state.targetDigit}</strong>
        </div>

        <div className="mnist-story-pad" aria-label="손글씨 입력 영역">
          <div className="mnist-story-pad-placeholder">
            <span>{isResultStep(state.step) ? 'AI가 본 숫자' : '여기에 크게 써요'}</span>
            <strong>{state.step === 'baseline-result' ? 5 : state.targetDigit}</strong>
          </div>
        </div>

        <div className="mnist-story-card-row" aria-label="모은 숫자 카드">
          {cardSlots.map((filled, index) => (
            <div
              key={index}
              className={`mnist-story-card-slot${filled ? ' filled' : ''}`}
            >
              {filled ? `${state.targetDigit} 카드` : `${index + 1}`}
            </div>
          ))}
        </div>
      </div>

      <aside className="mnist-story-guide">
        <div className="mnist-story-speaker">{content.speaker}</div>
        <div>
          <h2>{content.title}</h2>
          <p>{content.body}</p>
        </div>
        <button className="mnist-story-action" type="button" onClick={advance}>
          {isCardCollectionStep(state.step) && state.collectedCount < state.requiredCount
            ? `${state.targetDigit} 카드 저장하기`
            : content.actionLabel}
        </button>
      </aside>
    </section>
  )
}
