import { useEffect, useMemo, useRef, useState } from 'react'

import {
  advanceMnistStoryExperienceState,
  createInitialMnistStoryExperienceState,
  getMnistStoryExperienceProgressLabel,
  getMnistStoryExperienceResultFeedback,
  getMnistStoryExperienceRewardSlotLabel,
  getMnistStoryExperienceStepContent,
  getMnistStoryExperienceVerdict,
  type MnistStoryExperienceStep,
} from '../utils/mnistStoryExperience'

import './MnistStoryExperience.css'

type MnistStoryExperienceProps = {
  onComplete?: () => void
}

const CANVAS_SIZE = 320
const STROKE_WIDTH = 22

function isCardCollectionStep(step: MnistStoryExperienceStep) {
  return step === 'collect-cards'
}

function requiresDrawing(step: MnistStoryExperienceStep) {
  return step === 'baseline-draw' || step === 'collect-cards' || step === 'retest-draw'
}

export default function MnistStoryExperience({ onComplete }: MnistStoryExperienceProps) {
  const [state, setState] = useState(createInitialMnistStoryExperienceState)
  const [hasDrawing, setHasDrawing] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isDrawingRef = useRef(false)
  const content = getMnistStoryExperienceStepContent(state.step)
  const verdict = getMnistStoryExperienceVerdict(state.step, state.targetDigit)
  const resultFeedback = getMnistStoryExperienceResultFeedback(state.step)
  const progressLabel = getMnistStoryExperienceProgressLabel(state)
  const showTarget = requiresDrawing(state.step)
  const showCards = isCardCollectionStep(state.step)
  const cardSlots = useMemo(
    () => Array.from({ length: state.requiredCount }, (_, index) => index < state.collectedCount),
    [state.collectedCount, state.requiredCount],
  )

  const prepareCanvas = () => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)
    context.lineWidth = STROKE_WIDTH
    context.lineCap = 'round'
    context.lineJoin = 'round'
    context.strokeStyle = '#111111'
  }

  useEffect(() => {
    prepareCanvas()
  }, [])

  const getPoint = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current
    if (!canvas) return null

    const rect = canvas.getBoundingClientRect()
    return {
      x: ((clientX - rect.left) / rect.width) * CANVAS_SIZE,
      y: ((clientY - rect.top) / rect.height) * CANVAS_SIZE,
    }
  }

  const startStroke = (clientX: number, clientY: number) => {
    if (!requiresDrawing(state.step)) return

    const context = canvasRef.current?.getContext('2d')
    const point = getPoint(clientX, clientY)
    if (!context || !point) return

    isDrawingRef.current = true
    context.beginPath()
    context.moveTo(point.x, point.y)
    context.lineTo(point.x, point.y)
    context.stroke()
    setHasDrawing(true)
  }

  const continueStroke = (clientX: number, clientY: number) => {
    if (!isDrawingRef.current) return

    const context = canvasRef.current?.getContext('2d')
    const point = getPoint(clientX, clientY)
    if (!context || !point) return

    context.lineTo(point.x, point.y)
    context.stroke()
    setHasDrawing(true)
  }

  const endStroke = () => {
    isDrawingRef.current = false
  }

  const clearCanvas = () => {
    endStroke()
    prepareCanvas()
    setHasDrawing(false)
  }

  const advance = () => {
    if (requiresDrawing(state.step) && !hasDrawing) {
      return
    }

    if (state.step === 'complete') {
      onComplete?.()
      return
    }

    const nextState = advanceMnistStoryExperienceState(state)
    setState(nextState)
    clearCanvas()

    if (nextState.step === 'complete') {
      onComplete?.()
    }
  }

  return (
    <section className="mnist-story-experience" aria-label="우체국 숫자 카드 체험">
      <div className="mnist-story-workspace">
        {showTarget ? (
          <div className="mnist-story-target">
            <span>이번 숫자</span>
            <strong>{state.targetDigit}</strong>
          </div>
        ) : null}

        {requiresDrawing(state.step) ? (
          <div className="mnist-story-pad" aria-label="손글씨 입력 영역">
            <canvas
              ref={canvasRef}
              className="mnist-story-canvas"
              width={CANVAS_SIZE}
              height={CANVAS_SIZE}
              aria-label="손글씨 숫자 쓰기"
              onMouseDown={(event) => startStroke(event.clientX, event.clientY)}
              onMouseMove={(event) => continueStroke(event.clientX, event.clientY)}
              onMouseUp={endStroke}
              onMouseLeave={endStroke}
              onTouchStart={(event) => {
                const touch = event.touches[0]
                if (touch) startStroke(touch.clientX, touch.clientY)
              }}
              onTouchMove={(event) => {
                const touch = event.touches[0]
                if (touch) continueStroke(touch.clientX, touch.clientY)
              }}
              onTouchEnd={endStroke}
            />
            <div className={`mnist-story-pad-placeholder${hasDrawing ? ' hidden' : ''}`}>
              <span>여기에 크게 써요</span>
              <strong>{state.targetDigit}</strong>
            </div>
          </div>
        ) : null}

        {verdict !== null ? (
          <div
            className={`mnist-story-verdict${resultFeedback ? ` ${resultFeedback.tone}` : ''}`}
            aria-label="AI가 본 숫자"
          >
            <span>AI가 본 숫자</span>
            <strong>{verdict}</strong>
            {resultFeedback ? (
              <p>
                <b>{resultFeedback.title}</b>
                {resultFeedback.description}
              </p>
            ) : null}
          </div>
        ) : null}

        {showCards ? (
          <div className="mnist-story-card-row" aria-label="모은 숫자 카드">
            {cardSlots.map((filled, index) => (
              <div
                key={index}
                className={`mnist-story-card-slot${filled ? ' filled' : ''}`}
              >
                {getMnistStoryExperienceRewardSlotLabel(filled, index, state.targetDigit)}
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <aside className="mnist-story-guide">
        <div className="mnist-story-mission">
          <span>미션</span>
          <h2>{content.missionTitle}</h2>
          <p>{content.missionHint}</p>
          {progressLabel ? <strong className="mnist-story-progress">{progressLabel}</strong> : null}
        </div>
        <button
          className="mnist-story-action"
          type="button"
          disabled={requiresDrawing(state.step) && !hasDrawing}
          onClick={advance}
        >
          {isCardCollectionStep(state.step) && state.collectedCount < state.requiredCount
            ? `${state.targetDigit} 카드 저장하기`
            : content.actionLabel}
        </button>
        {requiresDrawing(state.step) ? (
          <button className="mnist-story-clear" type="button" onClick={clearCanvas}>
            다시 쓰기
          </button>
        ) : null}
      </aside>
    </section>
  )
}
