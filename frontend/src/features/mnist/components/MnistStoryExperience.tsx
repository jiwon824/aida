import { useEffect, useMemo, useRef, useState } from 'react'

import {
  advanceMnistStoryExperienceState,
  createInitialMnistStoryExperienceState,
  getMnistStoryExperienceDigitFontClass,
  getMnistStoryExperienceProgressLabel,
  getMnistStoryExperienceRewardSlotLabel,
  getMnistStoryExperienceStepContent,
  getMnistStoryExperienceVerdict,
  type MnistStoryExperienceState,
  type MnistStoryExperienceStep,
} from '../utils/mnistStoryExperience'
import type { MnistSample } from '../types'
import { canvasToMnistImageData } from '../utils/mnistCanvasSample'
import { predictMnist } from '../utils/mnistModel'

import './MnistStoryExperience.css'

type MnistStoryExperienceProps = {
  initialState?: MnistStoryExperienceState
  onCollectSample?: (sample: MnistSample) => Promise<void> | void
  onComplete?: () => void
  predictDigit?: (canvas: HTMLCanvasElement) => Promise<number | null>
}

const CANVAS_SIZE = 320
const STROKE_WIDTH = 22
const EXPERIENCE_LABEL = '\uC6B0\uCCB4\uAD6D \uC22B\uC790 \uCE74\uB4DC \uCCB4\uD5D8'
const CURRENT_DIGIT_LABEL = '\uC774\uBC88 \uC22B\uC790'
const HANDWRITING_PAD_LABEL = '\uC190\uAE00\uC528 \uC785\uB825 \uC601\uC5ED'
const HANDWRITING_CANVAS_LABEL = '\uC190\uAE00\uC528 \uC22B\uC790 \uC4F0\uAE30'
const AI_VERDICT_LABEL = 'AI\uAC00 \uBCF8 \uC22B\uC790'
const COLLECTED_CARD_LABEL = '\uBAA8\uC740 \uC22B\uC790 \uCE74\uB4DC'
const MISSION_LABEL = '\uBBF8\uC158'
const CLEAR_LABEL = '\uB2E4\uC2DC \uC4F0\uAE30'
const AUGMENT_SAMPLE_DIGITS = [3, 5, 8, 2, 7, 0]

function isCardCollectionStep(step: MnistStoryExperienceStep) {
  return step === 'collect-cards'
}

function requiresDrawing(step: MnistStoryExperienceStep) {
  return step === 'collect-cards' || step === 'test-draw'
}

async function predictStoryDigit(canvas: HTMLCanvasElement) {
  const result = await predictMnist(canvas)
  const first = result.topCandidates[0]

  if (result.activePixelCount === 0 || !first) return null
  return Number(first.digit)
}

export default function MnistStoryExperience({
  initialState,
  onCollectSample,
  onComplete,
  predictDigit = predictStoryDigit,
}: MnistStoryExperienceProps) {
  const [state, setState] = useState(initialState ?? createInitialMnistStoryExperienceState)
  const [hasDrawing, setHasDrawing] = useState(false)
  const [isPredicting, setIsPredicting] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isDrawingRef = useRef(false)
  const content = getMnistStoryExperienceStepContent(state.step)
  const verdict = getMnistStoryExperienceVerdict(state.step, state.targetDigit, state.predictedDigit)
  const progressLabel = getMnistStoryExperienceProgressLabel(state)
  const digitFontClass = getMnistStoryExperienceDigitFontClass(state)
  const showMissionCopy = Boolean(content.missionTitle || content.missionHint)
  const showMission = Boolean(showMissionCopy || progressLabel)
  const showTarget = requiresDrawing(state.step)
  const showCards = isCardCollectionStep(state.step)
  const showAugmenting = state.step === 'augmenting'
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

  const advance = async () => {
    if (isPredicting || isSaving || (requiresDrawing(state.step) && !hasDrawing)) {
      return
    }

    if (state.step === 'complete') {
      onComplete?.()
      return
    }

    let nextState: MnistStoryExperienceState

    if (state.step === 'collect-cards') {
      const canvas = canvasRef.current
      if (!canvas) return

      const imageData = canvasToMnistImageData(canvas)
      if (!imageData) return

      if (onCollectSample) {
        setIsSaving(true)
        try {
          await onCollectSample({
            imageData,
            label: state.targetDigit,
            sourceMode: 'tutorial',
            collectedAt: Date.now(),
          })
        } finally {
          setIsSaving(false)
        }
      }

      nextState = advanceMnistStoryExperienceState(state)
    } else if (state.step === 'test-draw') {
      const canvas = canvasRef.current
      if (!canvas) return

      setIsPredicting(true)
      try {
        const predictedDigit = await predictDigit(canvas)
        if (predictedDigit === null) return
        nextState = advanceMnistStoryExperienceState(state, { predictedDigit })
      } finally {
        setIsPredicting(false)
      }
    } else {
      nextState = advanceMnistStoryExperienceState(state)
    }

    if (nextState.step === 'complete' && onComplete) {
      onComplete()
      return
    }

    setState(nextState)
    clearCanvas()
  }

  return (
    <section className="mnist-story-experience" aria-label={EXPERIENCE_LABEL}>
      <div className="mnist-story-workspace">
        {showTarget ? (
          <div className="mnist-story-target">
            <span>{CURRENT_DIGIT_LABEL}</span>
            <strong className={digitFontClass}>{state.targetDigit}</strong>
          </div>
        ) : null}

        {requiresDrawing(state.step) ? (
          <div className="mnist-story-pad" aria-label={HANDWRITING_PAD_LABEL}>
            <canvas
              ref={canvasRef}
              className="mnist-story-canvas"
              width={CANVAS_SIZE}
              height={CANVAS_SIZE}
              aria-label={HANDWRITING_CANVAS_LABEL}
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
            <div className="mnist-story-pad-placeholder">
              <strong className={`mnist-story-pad-example ${digitFontClass}`}>{state.targetDigit}</strong>
            </div>
          </div>
        ) : null}

        {verdict !== null ? (
          <div className="mnist-story-verdict" aria-label={AI_VERDICT_LABEL}>
            <span>{AI_VERDICT_LABEL}</span>
            <strong>{verdict}</strong>
          </div>
        ) : null}

        {showAugmenting ? (
          <div className="mnist-story-augment-stage" aria-label={content.missionTitle}>
            {AUGMENT_SAMPLE_DIGITS.map((digit, index) => (
              <span
                key={`${digit}-${index}`}
                className={`mnist-story-augment-card variant-${index + 1}`}
              >
                {digit}
              </span>
            ))}
          </div>
        ) : null}

        {showCards ? (
          <div className="mnist-story-card-row" aria-label={COLLECTED_CARD_LABEL}>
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
        {showMission ? (
          showMissionCopy ? (
            <div className="mnist-story-mission">
              <span>{MISSION_LABEL}</span>
              {content.missionTitle ? <h2>{content.missionTitle}</h2> : null}
              {content.missionHint ? <p>{content.missionHint}</p> : null}
              {progressLabel ? <strong className="mnist-story-progress">{progressLabel}</strong> : null}
            </div>
          ) : progressLabel ? (
            <strong className="mnist-story-progress">{progressLabel}</strong>
          ) : null
        ) : null}
        <button
          className="mnist-story-action"
          type="button"
          disabled={isPredicting || isSaving || (requiresDrawing(state.step) && !hasDrawing)}
          onClick={advance}
        >
          {content.actionLabel}
        </button>
        {requiresDrawing(state.step) ? (
          <button className="mnist-story-clear" type="button" onClick={clearCanvas}>
            {CLEAR_LABEL}
          </button>
        ) : null}
      </aside>
    </section>
  )
}
