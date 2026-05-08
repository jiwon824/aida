/* eslint-disable react-hooks/exhaustive-deps */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import aiIdle6Src from '@/assets/sprites/characters/ai/ai-idle-6.webp'
import envelopeEmptySrc from '@/assets/images/story/mnist/envelope-empty.webp'
import envelopeSealedSrc from '@/assets/images/story/mnist/envelope-sealed.webp'

import {
  advanceMnistStoryExperienceState,
  createInitialMnistStoryExperienceState,
  getMnistStoryExperienceDigitFontClass,
  getMnistStoryExperienceProgressLabel,
  getMnistStoryExperienceRewardSlotLabel,
  getMnistStoryExperienceStepContent,
  getMnistStoryExperienceTotalProgress,
  getMnistStoryExperienceVerdict,
  type MnistStoryExperienceState,
  type MnistStoryExperienceStep,
} from '../utils/mnistStoryExperience'
import type { MnistSample } from '../types'
import { canvasToMnistImageData } from '../utils/mnistCanvasSample'
import { predictMnist } from '../utils/mnistModel'
import { SampleThumbnail } from './MnistSampleGallery'

import './MnistStoryExperience.css'

type MnistStoryExperienceProps = {
  collectedSamples?: MnistSample[]
  initialState?: MnistStoryExperienceState
  onCollectSample?: (sample: MnistSample) => Promise<MnistSample | void> | MnistSample | void
  onComplete?: () => void
  onStateChange?: (state: MnistStoryExperienceState) => void
  onTrainSamples?: (samples: MnistSample[]) => Promise<void> | void
  predictDigit?: (canvas: HTMLCanvasElement) => Promise<number | null>
}

const CANVAS_SIZE = 320
const COLLECT_STROKE_WIDTH = 22
const TEST_STROKE_WIDTH = 22
const EXPERIENCE_LABEL = '우체국 숫자 카드 체험'
const CURRENT_DIGIT_LABEL = '숫자 이름표'
const HANDWRITING_PAD_LABEL = '손글씨 입력 영역'
const HANDWRITING_CANVAS_LABEL = '손글씨 숫자 쓰기'
const AI_VERDICT_LABEL = 'AI가 본 숫자'
const COLLECTED_CARD_LABEL = '모은 숫자 카드'
const MISSION_LABEL = '미션'
const CLEAR_LABEL = '다시 쓰기'
const TRAIN_READY_TITLE = '다양한 손글씨 숫자 카드가 모였어요'
const TRAIN_READY_HINT = '이제 AI가 여러 모양의 손글씨 숫자를 배워요'
const AUGMENT_NOTE = 'AI가 여러 모양의 손글씨 숫자를 보고 있어요'
const TEST_COACHMARK_LABEL = 'AI에게 손글씨 숫자를 보여주세요'
const MIN_TRAINING_VISUAL_DURATION_MS = 3200
const CARD_COMPLETE_VISUAL_DURATION_MS = 1400

function wait(ms: number) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

function isCardCollectionStep(step: MnistStoryExperienceStep) {
  return step === 'collect-cards'
}

function requiresDrawing(step: MnistStoryExperienceStep) {
  return step === 'collect-cards' || step === 'test-draw'
}

// eslint-disable-next-line react-refresh/only-export-components
export function prepareMnistStoryCanvas(
  canvas: HTMLCanvasElement,
  step: MnistStoryExperienceStep,
) {
  const context = canvas.getContext('2d')
  if (!context) return

  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)
  context.lineWidth = step === 'test-draw' ? TEST_STROKE_WIDTH : COLLECT_STROKE_WIDTH
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.strokeStyle = '#111111'
}

async function predictStoryDigit(canvas: HTMLCanvasElement) {
  const result = await predictMnist(canvas)
  const first = result.topCandidates[0]

  if (result.activePixelCount === 0 || !first) return null
  return Number(first.digit)
}

export default function MnistStoryExperience({
  collectedSamples = [],
  initialState,
  onCollectSample,
  onComplete,
  onStateChange,
  onTrainSamples,
  predictDigit = predictStoryDigit,
}: MnistStoryExperienceProps) {
  const [state, setState] = useState(initialState ?? createInitialMnistStoryExperienceState)
  const [hasDrawing, setHasDrawing] = useState(false)
  const [isPredicting, setIsPredicting] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [localCollectedSamples, setLocalCollectedSamples] = useState(collectedSamples)
  const [completedCardPreview, setCompletedCardPreview] = useState<{ digit: number } | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isDrawingRef = useRef(false)
  const localCollectedSamplesRef = useRef(localCollectedSamples)
  const onTrainSamplesRef = useRef(onTrainSamples)
  const content = getMnistStoryExperienceStepContent(state.step)
  const verdict = getMnistStoryExperienceVerdict(state.step, state.targetDigit, state.predictedDigit)
  const progressLabel = getMnistStoryExperienceProgressLabel(state)
  const totalProgress = getMnistStoryExperienceTotalProgress(state)
  const digitFontClass = getMnistStoryExperienceDigitFontClass(state)
  const showMissionCopy = Boolean(content.missionTitle || content.missionHint)
  const showMission = Boolean(showMissionCopy || progressLabel)
  const showTarget = requiresDrawing(state.step)
  const showCards = isCardCollectionStep(state.step) || completedCardPreview !== null
  const showTrainReady = state.step === 'ready-to-train'
  const showAugmenting = state.step === 'augmenting'
  const showFocusedTest = state.step === 'test-draw' || state.step === 'test-result'
  const showPadExample = !(
    isCardCollectionStep(state.step) &&
    state.collectedCount === state.requiredCount - 1
  )
  const augmentSamples = localCollectedSamples.length > 0
    ? localCollectedSamples.slice(-6)
    : []
  const cardSlotDigit = completedCardPreview?.digit ?? state.targetDigit
  const cardSlots = useMemo(
    () => Array.from(
      { length: state.requiredCount },
      (_, index) => completedCardPreview !== null || index < state.collectedCount,
    ),
    [completedCardPreview, state.collectedCount, state.requiredCount],
  )

  const prepareCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    prepareMnistStoryCanvas(canvas, state.step)
  }, [state.step])

  const setCanvasNode = useCallback((canvas: HTMLCanvasElement | null) => {
    canvasRef.current = canvas
    if (!canvas || !requiresDrawing(state.step)) return

    prepareMnistStoryCanvas(canvas, state.step)
  }, [state.step])

  useEffect(() => {
    if (!requiresDrawing(state.step)) return

    prepareCanvas()
  }, [prepareCanvas, state.step])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLocalCollectedSamples((prev) =>
      collectedSamples.length > prev.length ? collectedSamples : prev,
    )
  }, [collectedSamples])

  useEffect(() => {
    localCollectedSamplesRef.current = localCollectedSamples
  }, [localCollectedSamples])

  useEffect(() => {
    onTrainSamplesRef.current = onTrainSamples
  }, [onTrainSamples])

  useEffect(() => {
    onStateChange?.(state)
  }, [state, onStateChange])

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

    context.lineWidth = state.step === 'test-draw' ? TEST_STROKE_WIDTH : COLLECT_STROKE_WIDTH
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

  useEffect(() => {
    if (state.step !== 'augmenting') return undefined

    let cancelled = false

    const trainAndAdvance = async () => {
      const trainingTask = (async () => {
        await onTrainSamplesRef.current?.(localCollectedSamplesRef.current)
      })().catch((error) => {
        console.error('MNIST story training failed', error)
      })

      await Promise.all([
        trainingTask,
        wait(MIN_TRAINING_VISUAL_DURATION_MS),
      ])

      if (cancelled) return

      setState((currentState) =>
        currentState.step === 'augmenting'
          ? advanceMnistStoryExperienceState(currentState)
          : currentState,
      )
      clearCanvas()
    }

    void trainAndAdvance()

    return () => {
      cancelled = true
    }
  }, [state.step])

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

      const sample: MnistSample = {
        imageData,
        label: state.targetDigit,
        sourceMode: 'tutorial',
        collectedAt: Date.now(),
      }

      if (onCollectSample) {
        setIsSaving(true)
        try {
          const savedSample = await onCollectSample(sample)
          setLocalCollectedSamples((prev) => [...prev, savedSample ?? sample])
        } finally {
          setIsSaving(false)
        }
      } else {
        setLocalCollectedSamples((prev) => [...prev, sample])
      }

      const completedCurrentDigit = state.collectedCount + 1 >= state.requiredCount
      nextState = advanceMnistStoryExperienceState(state)

      if (completedCurrentDigit) {
        setCompletedCardPreview({ digit: state.targetDigit })
        window.setTimeout(() => {
          setCompletedCardPreview(null)
        }, CARD_COMPLETE_VISUAL_DURATION_MS)
      }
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
    <section
      className={[
        'mnist-story-experience',
        state.step,
        showFocusedTest ? 'focused-test' : '',
        showAugmenting ? 'augmenting' : '',
      ].filter(Boolean).join(' ')}
      aria-label={EXPERIENCE_LABEL}
    >
      <div className="mnist-story-workspace">
        {state.step === 'test-draw' ? (
          <div className="mnist-story-test-coachmark">{TEST_COACHMARK_LABEL}</div>
        ) : null}

        {showTarget ? (
          <div className="mnist-story-target">
            <span>{CURRENT_DIGIT_LABEL}</span>
            <strong className="mnist-story-target-digit">{state.targetDigit}</strong>
          </div>
        ) : null}

        {requiresDrawing(state.step) ? (
          <div className="mnist-story-pad" aria-label={HANDWRITING_PAD_LABEL}>
            <canvas
              ref={setCanvasNode}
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
            {showPadExample ? (
              <div className="mnist-story-pad-placeholder">
                <strong className={`mnist-story-pad-example ${digitFontClass}`}>{state.targetDigit}</strong>
              </div>
            ) : null}
          </div>
        ) : null}

        {verdict !== null ? (
          <div className="mnist-story-verdict mnist-story-verdict-card" aria-label={AI_VERDICT_LABEL}>
            <span>{AI_VERDICT_LABEL}</span>
            <strong>{verdict}</strong>
          </div>
        ) : null}

        {showTrainReady ? (
          <div className="mnist-story-train-ready">
            <strong>{TRAIN_READY_TITLE}</strong>
            <span>{TRAIN_READY_HINT}</span>
          </div>
        ) : null}

        {showAugmenting ? (
          <div className="mnist-story-augment-stage" aria-label={AUGMENT_NOTE}>
            <div className="mnist-story-augment-note">{AUGMENT_NOTE}</div>
            {augmentSamples.map((sample, index) => (
              <div
                key={sample.id ?? `${sample.label}-${sample.collectedAt}-${index}`}
                className={`mnist-story-augment-card variant-${index + 1}`}
              >
                <SampleThumbnail sample={sample} size={58} />
              </div>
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
                {getMnistStoryExperienceRewardSlotLabel(filled, index, cardSlotDigit)}
              </div>
            ))}
          </div>
        ) : null}

        {completedCardPreview !== null ? (
          <div className="mnist-story-envelope-reward" aria-live="polite">
            <img
              className="mnist-story-envelope-img empty"
              src={envelopeEmptySrc}
              alt=""
              aria-hidden="true"
            />
            <img
              className="mnist-story-envelope-img sealed"
              src={envelopeSealedSrc}
              alt=""
              aria-hidden="true"
            />
            <p className="mnist-story-envelope-label">
              {completedCardPreview.digit} 카드 완성!
            </p>
            <img
              className="mnist-story-envelope-character"
              src={aiIdle6Src}
              alt=""
              aria-hidden="true"
            />
          </div>
        ) : null}
      </div>

      {!showAugmenting ? (
        <aside className="mnist-story-guide">
          {totalProgress !== null ? (
            <div className="mnist-story-total-progress" aria-label={`손글씨 숫자 카드 ${totalProgress.collected}/${totalProgress.total}`}>
              <div className="mnist-story-total-progress-header">
                <span>손글씨 숫자 카드</span>
                <strong>{totalProgress.collected}/{totalProgress.total}</strong>
              </div>
              <div className="mnist-story-total-progress-track" role="progressbar" aria-valuenow={totalProgress.collected} aria-valuemin={0} aria-valuemax={totalProgress.total}>
                <div
                  className="mnist-story-total-progress-fill"
                  style={{ width: `${(totalProgress.collected / totalProgress.total) * 100}%` }}
                />
              </div>
            </div>
          ) : null}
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
      ) : null}
    </section>
  )
}
