/* eslint-disable react-hooks/exhaustive-deps */
import type { ReactNode } from 'react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import {
  advanceMnistStoryExperienceState,
  createInitialMnistStoryExperienceState,
  getMnistStoryDigitCompletionPreviewState,
  getMnistStoryExperienceDigitFontClass,
  getMnistStoryExperienceRewardSlotLabel,
  getMnistStoryExperienceScriptedPrediction,
  getMnistStoryExperienceStepContent,
  getMnistStoryExperienceTotalProgress,
  hasNextMnistStoryExperienceTest,
  isMnistStoryDigitCompletionSample,
  skipMnistStoryExperienceToFirstTest,
  type MnistStoryExperienceState,
  type MnistStoryExperienceStep,
} from '../utils/mnistStoryExperience'
import type { MnistSample } from '../types'
import { canvasToMnistImageData } from '../utils/mnistCanvasSample'
import { createAugmentPreviewSamples, createDigitFontSample } from '../utils/mnistAugmentationPreview'
import { predictMnist } from '../utils/mnistModel'
import { SampleThumbnail } from './MnistSampleGallery'
import guideChildPointLeftSrc from '@/assets/sprites/common/guide-child-point-left.webp'
import { useSFX } from '@/features/story/shared/hooks/useSFX'
import { getPlayerCharacterAssets } from '@/features/story/utils/playerCharacterAssets'

import './MnistStoryExperience.css'

type MnistStoryExperienceProps = {
  collectedSamples?: MnistSample[]
  collectionReactionSlot?: ReactNode
  completeAfterCollection?: boolean
  displayVariant?: 'default' | 'story'
  guideReactionSlot?: ReactNode
  initialState?: MnistStoryExperienceState
  onCollectSample?: (sample: MnistSample) => Promise<MnistSample | void> | MnistSample | void
  onComplete?: () => void
  onStateChange?: (state: MnistStoryExperienceState) => void
  onPredictingChange?: (isPredicting: boolean) => void
  onTrainSamples?: (samples: MnistSample[]) => Promise<void> | void
  predictDigit?: (canvas: HTMLCanvasElement) => Promise<number | null>
  selectedCharacterId?: number | null
  scriptFinalTestPredictions?: boolean
  showFinalTestTemplateDigit?: boolean
}

type StarReward = {
  key: number
  stars: number
}

const CANVAS_SIZE = 320
const COLLECT_STROKE_WIDTH = 22
const TEST_STROKE_WIDTH = 22
const EXPERIENCE_LABEL = '우체국 숫자 카드 체험'
const CURRENT_DIGIT_LABEL = '숫자 이름표'
const HANDWRITING_PAD_LABEL = '손글씨 입력 영역'
const HANDWRITING_CANVAS_LABEL = '손글씨 숫자 쓰기'
const COLLECTED_CARD_LABEL = '모은 숫자 카드'
const MISSION_LABEL = '미션'
const CLEAR_LABEL = '다시 쓰기'
const EXTRA_TEST_LABEL = '테스트 더 해보기'
const SKIP_COLLECTION_LABEL = '스킵'
const AUGMENT_HEADLINE = '이 글씨로 새 카드를 더 만들어 볼게!'
const AUGMENT_DETAIL_PHRASES = ['빙글~ 돌리고,', '쭉쭉 늘리고,', '휙휙 비틀고!'] as const
const AUGMENT_VARIANT_KINDS = ['spin', 'stretch', 'twist'] as const
const DIGIT_COMPLETION_FEEDBACK_MS = 600
const FINAL_COLLECTION_COMPLETION_PAUSE_MS = 1200
const COLLECTION_REWARD_BURST_MS = 900
const STAR_REWARD_BURST_MS = 1700
const AUGMENT_INTRO_DURATION_MS = 4000
const MIN_TRAINING_VISUAL_DURATION_MS = 5000
const MIN_ANALYSIS_DURATION_MS = 2400

function wait(ms: number) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

function waitForNextPaint() {
  return new Promise<void>((resolve) => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => resolve())
    })
  })
}

function isCardCollectionStep(step: MnistStoryExperienceStep) {
  return step === 'collect-cards'
}

function requiresDrawing(step: MnistStoryExperienceStep) {
  return step === 'collect-cards' || step === 'test-draw'
}

function getDigitCompletionFeedbackMs(state: MnistStoryExperienceState) {
  return state.currentDigitIndex === 9 && state.targetDigit === 9
    ? FINAL_COLLECTION_COMPLETION_PAUSE_MS
    : DIGIT_COMPLETION_FEEDBACK_MS
}

function isKeyboardSubmitTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return true

  return !target.closest('input, textarea, select, button, [contenteditable="true"]')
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
  collectionReactionSlot,
  completeAfterCollection = false,
  displayVariant = 'default',
  guideReactionSlot,
  initialState,
  onCollectSample,
  onComplete,
  onStateChange,
  onPredictingChange,
  onTrainSamples,
  predictDigit = predictStoryDigit,
  selectedCharacterId = null,
  scriptFinalTestPredictions = false,
  showFinalTestTemplateDigit = true,
}: MnistStoryExperienceProps) {
  const [state, setState] = useState(initialState ?? createInitialMnistStoryExperienceState)
  const [hasDrawing, setHasDrawing] = useState(false)
  const [isPredicting, setIsPredicting] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isCompletingDigit, setIsCompletingDigit] = useState(false)
  const [submittedDrawingUrl, setSubmittedDrawingUrl] = useState<string | null>(null)
  const [collectionRewardKey, setCollectionRewardKey] = useState(0)
  const [starReward, setStarReward] = useState<StarReward | null>(null)
  const [localCollectedSamples, setLocalCollectedSamples] = useState(collectedSamples)
  const [isAugmentTraining, setIsAugmentTraining] = useState(false)
  const [loadingDotCount, setLoadingDotCount] = useState(1)
  const { playSFX, stopSFX } = useSFX()
  // const { playSFX } = useSFX()
  const playerAssets = getPlayerCharacterAssets(selectedCharacterId)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const digitCompletionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const collectionRewardTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const starRewardTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const playedInitialTestCardSfxRef = useRef(false)
  const isDrawingRef = useRef(false)
  const localCollectedSamplesRef = useRef(localCollectedSamples)
  const onStateChangeRef = useRef(onStateChange)
  const onPredictingChangeRef = useRef(onPredictingChange)
  const onTrainSamplesRef = useRef(onTrainSamples)
  const content = getMnistStoryExperienceStepContent(state.step)
  const totalProgress = getMnistStoryExperienceTotalProgress(state)
  const storyCollectionTarget = state.requiredCount * 10
  const shouldShowStoryProgressComplete =
    displayVariant === 'story' &&
    totalProgress &&
    (state.step === 'collect-cards' || state.step === 'ready-to-train') &&
    totalProgress.collected >= storyCollectionTarget
  const displayProgress =
    shouldShowStoryProgressComplete
      ? { ...totalProgress, goal: totalProgress.collected }
      : totalProgress
  const displayProgressPercent = displayProgress
    ? Math.min(100, (displayProgress.collected / Math.max(1, displayProgress.goal)) * 100)
    : 0
  const digitFontClass = getMnistStoryExperienceDigitFontClass(state)
  const showMissionCopy = Boolean(content.missionTitle || content.missionHint)
  const showTarget = requiresDrawing(state.step)
  const showCards = isCardCollectionStep(state.step)
  const reservesCollectionReactionSlot = showCards
  const showCollectionReaction = collectionReactionSlot !== undefined && collectionReactionSlot !== null
  const showAugmenting = state.step === 'augmenting'
  const showFocusedTest = state.step === 'test-draw' || state.step === 'test-result'
  const showExtraTestAction = hasNextMnistStoryExperienceTest(state)
  const showCollectionSkip = state.step === 'collect-cards' && state.targetDigit >= 2 && state.targetDigit <= 9
  const showCollectionReward = state.step === 'collect-cards' && collectionRewardKey > 0
  const showStarReward = starReward !== null
  const earnedStarCount = displayProgress ? Math.min(3, Math.floor(displayProgress.collected / 10)) : 0
  const showPadExample = !(
    isPredicting ||
    state.step === 'test-result' ||
    (!showFinalTestTemplateDigit && showFocusedTest) ||
    (isCardCollectionStep(state.step) && state.collectedCount >= state.requiredCount - 1)
  )
  const augmentDigit = useMemo(() => {
    const last = localCollectedSamples.at(-1)
    if (last) return last.label
    return state.targetDigit
  }, [localCollectedSamples, state.targetDigit])
  const [fontsReadyToken, setFontsReadyToken] = useState(0)
  useEffect(() => {
    if (typeof document === 'undefined' || !document.fonts?.load) return
    let cancelled = false
    void document.fonts
      .load('700 22px "Ownglyph wiseelist"')
      .then(() => {
        if (!cancelled) setFontsReadyToken((n) => n + 1)
      })
      .catch(() => {
        /* 폰트 로드 실패해도 fallback으로 진행 */
      })
    return () => {
      cancelled = true
    }
  }, [])
  const augmentBaseSample = useMemo<MnistSample | null>(() => {
    if (state.step !== 'augmenting') return null
    return createDigitFontSample(augmentDigit, 'Ownglyph wiseelist', {
      id: `augment-base-${augmentDigit}-${fontsReadyToken}`,
      label: augmentDigit,
    })
  }, [state.step, augmentDigit, fontsReadyToken])
  const augmentVariantSamples = useMemo(
    () => (augmentBaseSample ? createAugmentPreviewSamples(augmentBaseSample) : []),
    [augmentBaseSample],
  )
  const cardSlots = useMemo(
    () => Array.from(
      { length: state.requiredCount },
      (_, index) => index < state.collectedCount,
    ),
    [state.collectedCount, state.requiredCount],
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
    if (!initialState) return
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(initialState)
     
    setLocalCollectedSamples(collectedSamples)
     
    setSubmittedDrawingUrl(null)
     
    setStarReward(null)
     
    setIsAugmentTraining(false)
  }, [initialState])  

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
    onStateChangeRef.current = onStateChange
  }, [onStateChange])

  useEffect(() => {
    onPredictingChangeRef.current = onPredictingChange
  }, [onPredictingChange])

  useEffect(() => {
    onPredictingChangeRef.current?.(isPredicting)
  }, [isPredicting])

  useEffect(() => {
    if (state.step !== 'test-draw' || state.testIndex !== 0) return
    if (playedInitialTestCardSfxRef.current) return
    playedInitialTestCardSfxRef.current = true
    playSFX('pop', false, 0.45)
  }, [playSFX, state.step, state.testIndex])

  useEffect(() => {
    onTrainSamplesRef.current = onTrainSamples
  }, [onTrainSamples])

  useEffect(() => () => {
    if (digitCompletionTimerRef.current !== null) {
      clearTimeout(digitCompletionTimerRef.current)
    }
    if (collectionRewardTimerRef.current !== null) {
      clearTimeout(collectionRewardTimerRef.current)
    }
    if (starRewardTimerRef.current !== null) {
      clearTimeout(starRewardTimerRef.current)
    }
  }, [])

  useEffect(() => {
    onStateChangeRef.current?.(state)
  }, [state])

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
    if (isCompletingDigit) return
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
    playSFX('pencil_write', true, 0.6, { playbackRate: 0.82 })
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
    stopSFX('pencil_write')
  }

  const clearCanvas = (withSfx = false) => {
    endStroke()
    prepareCanvas()
    setHasDrawing(false)
    if (withSfx) {
      playSFX('click', false, 0.35)
    }
  }

  const skipToFirstTest = () => {
    if (!showCollectionSkip || isSaving || isCompletingDigit || isPredicting) return

    if (digitCompletionTimerRef.current !== null) {
      clearTimeout(digitCompletionTimerRef.current)
      digitCompletionTimerRef.current = null
    }

    setIsCompletingDigit(false)
    setSubmittedDrawingUrl(null)
    setState(skipMnistStoryExperienceToFirstTest(state))
    clearCanvas(true)
  }

  const triggerCollectionReward = () => {
    if (collectionRewardTimerRef.current !== null) {
      clearTimeout(collectionRewardTimerRef.current)
    }

    setCollectionRewardKey((key) => key + 1)
    playSFX('paper_attach', false, 0.8)
    collectionRewardTimerRef.current = setTimeout(() => {
      collectionRewardTimerRef.current = null
      setCollectionRewardKey(0)
    }, COLLECTION_REWARD_BURST_MS)
  }

  const triggerStarReward = (nextTotalCollected: number) => {
    if (nextTotalCollected < 10 || nextTotalCollected % 10 !== 0) return

    if (starRewardTimerRef.current !== null) {
      clearTimeout(starRewardTimerRef.current)
    }

    setStarReward({
      key: nextTotalCollected,
      stars: Math.min(3, nextTotalCollected / 10),
    })
    playSFX('mnist_star_coin', false, 0.8)
    starRewardTimerRef.current = setTimeout(() => {
      starRewardTimerRef.current = null
      setStarReward(null)
    }, STAR_REWARD_BURST_MS)
  }

  useEffect(() => {
    if (state.step !== 'augmenting') return undefined

    let cancelled = false
    
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsAugmentTraining(false)

    const trainAndAdvance = async () => {
      await waitForNextPaint()
      playSFX('augment_magic', false, 0.75)
      // Let the story augmentation cards complete their intro before TF.js starts.
      await wait(AUGMENT_INTRO_DURATION_MS)
      if (cancelled) return
      setIsAugmentTraining(true)
      await waitForNextPaint()
      if (cancelled) return

      const trainingTask = (async () => {
        await onTrainSamplesRef.current?.(localCollectedSamplesRef.current)
      })().catch((error) => {
        console.error('MNIST story training failed', error)
      })

      await Promise.all([
        trainingTask,
        wait(Math.max(0, MIN_TRAINING_VISUAL_DURATION_MS - AUGMENT_INTRO_DURATION_MS)),
      ])

      if (cancelled) return
      setIsAugmentTraining(false)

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
      setIsAugmentTraining(false)
    }
  }, [playSFX, state.step])

  useEffect(() => {
    if (!isAugmentTraining) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoadingDotCount(1)
      return undefined
    }

    const intervalId = window.setInterval(() => {
      setLoadingDotCount((prev) => (prev % 5) + 1)
    }, 450)

    return () => window.clearInterval(intervalId)
  }, [isAugmentTraining])

  const advance = async () => {
    if (isPredicting || isSaving || isCompletingDigit || (requiresDrawing(state.step) && !hasDrawing)) {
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

      triggerCollectionReward()
      triggerStarReward(state.currentDigitIndex * state.requiredCount + state.collectedCount + 1)

      if (isMnistStoryDigitCompletionSample(state)) {
        const completionState = getMnistStoryDigitCompletionPreviewState(state)
        setIsCompletingDigit(true)
        setState(completionState)
        playSFX('pop', false, 0.45)
        clearCanvas()
        digitCompletionTimerRef.current = setTimeout(() => {
          digitCompletionTimerRef.current = null
          const nextCollectionState = advanceMnistStoryExperienceState(state)
          if (completeAfterCollection && nextCollectionState.step === 'ready-to-train') {
            setIsCompletingDigit(false)
            onComplete?.()
          } else {
            setState((currentState) => (
              currentState.step === completionState.step &&
              currentState.targetDigit === completionState.targetDigit &&
              currentState.currentDigitIndex === completionState.currentDigitIndex &&
              currentState.collectedCount === completionState.collectedCount
                ? nextCollectionState
                : currentState
            ))
            setIsCompletingDigit(false)
          }
        }, getDigitCompletionFeedbackMs(state))
        return
      }

      nextState = advanceMnistStoryExperienceState(state)
    } else if (state.step === 'test-draw') {
      const canvas = canvasRef.current
      if (!canvas) return

      setIsPredicting(true)
      playSFX('mnist_scan', false, 0.65, { stopAfterMs: MIN_ANALYSIS_DURATION_MS })
      await waitForNextPaint()
      await wait(50) // 브라우저가 isPredicting 상태에 맞춘 CSS 애니메이션을 확실히 페인트할 시간을 보장
      try {
        const dataUrl = canvas.toDataURL()
        const [predictedDigit] = await Promise.all([
          predictDigit(canvas),
          wait(MIN_ANALYSIS_DURATION_MS),
        ])
        if (predictedDigit === null) return
        const resultDigit = scriptFinalTestPredictions
          ? getMnistStoryExperienceScriptedPrediction(state, predictedDigit)
          : predictedDigit
        setSubmittedDrawingUrl(dataUrl)
        const isCorrectPrediction = resultDigit === state.targetDigit
        if (isCorrectPrediction) {
          playSFX('mnist_correct', false, 0.7)
        } else {
          setTimeout(() => {
            playSFX('mnist_incorrect', false, 0.42)
          }, 500)
        }
        nextState = advanceMnistStoryExperienceState(state, { predictedDigit: resultDigit })
      } finally {
        stopSFX('mnist_scan')
        setIsPredicting(false)
      }
    } else {
      if (state.step === 'ready-to-train') {
        playSFX('robot_repair', false, 0.8)
      } else if (state.step === 'test-result') {
        playSFX('click', false, 0.5)
      }
      if (state.step === 'test-result') {
        setSubmittedDrawingUrl(null)
      }
      nextState = advanceMnistStoryExperienceState(state)
    }

    if (completeAfterCollection && nextState.step === 'ready-to-train') {
      onComplete?.()
      return
    }

    if (nextState.step === 'complete' && onComplete) {
      onComplete()
      return
    }

    setState(nextState)
    clearCanvas()
  }

  const continueExtraTest = () => {
    if (isPredicting || isSaving || isCompletingDigit || !showExtraTestAction) {
      return
    }

    setSubmittedDrawingUrl(null)
    playSFX('click', false, 0.5)
    setState(advanceMnistStoryExperienceState(state, { continueExtraTest: true }))
    clearCanvas()
  }

  useEffect(() => {
    if (!requiresDrawing(state.step)) return undefined

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return
      if (event.code !== 'Enter' && event.code !== 'Space') return
      if (!isKeyboardSubmitTarget(event.target)) return

      event.preventDefault()
      void advance()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [advance, state.step])

  return (
    <section
      className={[
        'mnist-story-experience',
        state.step,
        reservesCollectionReactionSlot ? 'with-collection-reaction' : '',
        showFocusedTest ? 'focused-test' : '',
        showAugmenting ? 'augmenting' : '',
        isAugmentTraining ? 'is-augment-training' : '',
        displayVariant === 'story' ? 'story-display' : '',
        showCollectionReward ? 'is-collection-reward' : '',
        showStarReward ? 'is-star-reward' : '',
      ].filter(Boolean).join(' ')}
      aria-label={EXPERIENCE_LABEL}
    >
      {reservesCollectionReactionSlot ? (
        <aside className="mnist-story-collection-reaction" aria-hidden="true">
          {showCollectionReaction ? collectionReactionSlot : null}
        </aside>
      ) : null}
      <div className="mnist-story-workspace">
        {showTarget ? (
          <div className="mnist-story-target">
            <span>{CURRENT_DIGIT_LABEL}</span>
            <strong className="mnist-story-target-digit">{state.targetDigit}</strong>
          </div>
        ) : null}

        {requiresDrawing(state.step) || state.step === 'test-result' ? (
          <div
            className={['mnist-story-pad', isPredicting ? 'is-scanning' : '', showCollectionReward ? 'is-collection-reward' : ''].filter(Boolean).join(' ')}
            aria-label={HANDWRITING_PAD_LABEL}
          >
            {requiresDrawing(state.step) ? (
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
            ) : null}
            {state.step === 'test-result' && submittedDrawingUrl ? (
              <img
                className="mnist-story-submitted-drawing"
                src={submittedDrawingUrl}
                alt=""
                aria-hidden="true"
              />
            ) : null}
            {showPadExample ? (
              <div className="mnist-story-pad-placeholder">
                <strong className={`mnist-story-pad-example ${digitFontClass}`}>{state.targetDigit}</strong>
              </div>
            ) : null}
          </div>
        ) : null}

        {showAugmenting ? (
          <div className="mnist-story-augment-fullscreen">
            <div className="mnist-story-augment-guide">
              <img className="mnist-story-augment-character" src={guideChildPointLeftSrc} alt="" aria-hidden="true" />
              <div className="mnist-story-augment-bubble">
                <span className="mnist-story-augment-bubble-headline">{AUGMENT_HEADLINE}</span>
                <span className="mnist-story-augment-bubble-detail">
                  {AUGMENT_DETAIL_PHRASES.map((phrase, index) => (
                    <span
                      key={phrase}
                      className={`mnist-story-augment-bubble-phrase phrase-${index + 1}`}
                    >
                      {phrase}
                      {index < AUGMENT_DETAIL_PHRASES.length - 1 ? ' ' : ''}
                    </span>
                  ))}
                  {isAugmentTraining ? (
                    <span className="mnist-story-augment-loading-dots" aria-hidden="true">
                      {'.'.repeat(loadingDotCount)}
                    </span>
                  ) : null}
                </span>
              </div>
            </div>

            <div
              className="mnist-story-augment-mega-stage"
              aria-label={`${AUGMENT_HEADLINE} ${AUGMENT_DETAIL_PHRASES.join(' ')}`}
            >
              {augmentBaseSample ? (
                <div className="mnist-story-augment-original-card">
                  <span className="mnist-story-augment-original-label">원본</span>
                  <SampleThumbnail sample={augmentBaseSample} size={140} />
                </div>
              ) : null}

              {augmentVariantSamples.map((sample, index) => {
                const kind = AUGMENT_VARIANT_KINDS[index] ?? 'spin'
                return (
                  <div
                    key={sample.id ?? `augment-variant-${index}`}
                    className={`mnist-story-augment-mega-card variant-${index + 1} kind-${kind}`}
                  >
                    <SampleThumbnail sample={sample} size={92} />
                  </div>
                )
              })}
            </div>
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

      {!showAugmenting ? (
        <aside className="mnist-story-guide">
          {showCollectionSkip ? (
            <button
              className="mnist-story-skip-collection"
              type="button"
              disabled={isSaving || isCompletingDigit || isPredicting}
              onClick={skipToFirstTest}
            >
              {SKIP_COLLECTION_LABEL}
            </button>
          ) : null}
          {guideReactionSlot}
          {displayProgress !== null ? (
            <div className="mnist-story-total-progress" aria-label={`수집한 카드 ${displayProgress.collected}장`}>
              <div className="mnist-story-total-progress-header">
                <span>손글씨 숫자 카드</span>
                <div className="mnist-story-progress-meta">
                  <strong
                    className="mnist-story-progress-count"
                  >
                    {displayProgress.collected}장
                  </strong>
                  <div className="mnist-story-star-meter" aria-label={`별 보상 ${earnedStarCount}/3`}>
                    {[0, 1, 2].map((index) => {
                      const starNumber = index + 1
                      return (
                        <span
                          key={starNumber}
                          className={[
                            'mnist-story-star-slot',
                            index < earnedStarCount ? 'filled' : '',
                            starReward?.stars === starNumber ? 'filling' : '',
                          ].filter(Boolean).join(' ')}
                        />
                      )
                    })}
                  </div>
                </div>
              </div>
              {showStarReward ? (
                <>
                  <div key={`star-${starReward.key}`} className="mnist-story-flying-star" aria-hidden="true" />
                  <div key={`star-character-${starReward.key}`} className="mnist-story-star-reward-character" aria-hidden="true">
                    <div className="mnist-story-star-reward-bubble">별 모았다!</div>
                    <img src={playerAssets.idlePortrait} alt="" />
                  </div>
                </>
              ) : null}
              <div className="mnist-story-total-progress-track-outer">
                <div
                  className="mnist-story-total-progress-track"
                  role="progressbar"
                  aria-valuenow={displayProgress.collected}
                  aria-valuemin={0}
                  aria-valuemax={displayProgress.goal}
                >
                  <div
                    className="mnist-story-total-progress-fill"
                    style={{ width: `${displayProgressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          ) : null}
          {showMissionCopy ? (
            <div className="mnist-story-mission">
              <span>{MISSION_LABEL}</span>
              {content.missionTitle ? <h2>{content.missionTitle}</h2> : null}
              {content.missionHint ? <p>{content.missionHint}</p> : null}
            </div>
          ) : null}
          {!isPredicting ? (
            <div className="mnist-story-actions">
              <button
                className="mnist-story-action"
                type="button"
                disabled={isSaving || isCompletingDigit || (requiresDrawing(state.step) && !hasDrawing)}
                onClick={advance}
              >
                {content.actionLabel}
              </button>
              {requiresDrawing(state.step) ? (
                <button className="mnist-story-clear" type="button" disabled={isCompletingDigit} onClick={() => clearCanvas(true)}>
                  {CLEAR_LABEL}
                </button>
              ) : null}
              {showExtraTestAction ? (
                <button className="mnist-story-clear" type="button" onClick={continueExtraTest}>
                  {EXTRA_TEST_LABEL}
                </button>
              ) : null}
            </div>
          ) : null}
        </aside>
      ) : null}

    </section>
  )
}
