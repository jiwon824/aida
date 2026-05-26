/* eslint-disable react-hooks/set-state-in-effect */
import { useCallback, useEffect, useRef, useState } from 'react'

import postOfficeBotPixelIdle1Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_idle_1.webp'
import postOfficeBotPixelIdle2Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_idle_2.webp'
import postOfficeBotPixelIdle3Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_idle_3.webp'
import postOfficeBotPixelIdle4Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_idle_4.webp'
import postOfficeBotPixelFail1Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_fail_1.webp'
import postOfficeBotPixelFail2Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_fail_2.webp'
import postOfficeBotPixelFail3Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_fail_3.webp'
import postOfficeBotPixelFail4Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_fail_4.webp'
import postOfficeBotPixelScan1Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_scan_1.webp'
import postOfficeBotPixelScan2Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_scan_2.webp'
import postOfficeBotPixelScan3Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_scan_3.webp'
import postOfficeBotPixelScan4Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_scan_4.webp'
import guideChildPointLeftSrc from '@/assets/sprites/common/guide-child-point-left.webp'
import { predictMnist } from '@/features/mnist/utils/mnistModel'
import { useSFX } from '@/features/story/shared/hooks/useSFX'
import './../../../mnist/components/MnistStoryExperience.css'

export type MnistDiscoveryHandwritingPhase = 'pad-intro' | 'write-test' | 'result'
export type MnistDiscoveryPostOfficeAiVariant = 'idle' | 'fail'

type MnistDiscoveryActionLabels = Partial<{
  padIntro: string
  predict: string
  next: string
  clear: string
  retry: string
}>

type MnistDiscoveryHandwritingSceneProps = {
  phase: MnistDiscoveryHandwritingPhase
  onComplete: (predictedDigit?: number, drawingDataUrl?: string) => void
  predictedDigit?: number | null
  drawingDataUrl?: string | null
  showAction?: boolean
  className?: string
  showPadExample?: boolean
  alwaysShowActions?: boolean
  targetDigit?: number
  coachmarkText?: string
  actionLabels?: MnistDiscoveryActionLabels
  forceTargetMisread?: boolean
  postOfficeAiVariant?: MnistDiscoveryPostOfficeAiVariant
  predictDigit?: (canvas: HTMLCanvasElement) => Promise<number | null>
  onRetry?: () => void
}

const TARGET_DIGIT = 3
const CANVAS_SIZE = 320
const STROKE_WIDTH = 16
const MIN_ANALYSIS_DURATION_MS = 3400
const DEFAULT_COACHMARK_TEXT = '회색 3을 따라 써보자.'

function isKeyboardSubmitTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return true

  return !target.closest('input, textarea, select, button, [contenteditable="true"]')
}

async function predictDiscoveryDigit(canvas: HTMLCanvasElement) {
  const result = await predictMnist(canvas)
  const topDigit = result.topCandidates[0]?.digit
  return topDigit === undefined ? null : Number(topDigit)
}

function wait(milliseconds: number) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, milliseconds)
  })
}

function prepareCanvas(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d')
  if (!context) return

  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)
  context.lineWidth = STROKE_WIDTH
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.strokeStyle = '#111111'
}

export default function MnistDiscoveryHandwritingScene({
  phase,
  onComplete,
  predictedDigit: externalPredictedDigit = null,
  drawingDataUrl = null,
  showAction = true,
  className = '',
  showPadExample = true,
  alwaysShowActions = false,
  targetDigit = TARGET_DIGIT,
  coachmarkText = DEFAULT_COACHMARK_TEXT,
  actionLabels = {},
  forceTargetMisread = true,
  postOfficeAiVariant = 'idle',
  predictDigit = predictDiscoveryDigit,
  onRetry,
}: MnistDiscoveryHandwritingSceneProps) {
  const [hasDrawing, setHasDrawing] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [predictedDigit, setPredictedDigit] = useState<number | null>(externalPredictedDigit)
  const { playSFX, stopSFX } = useSFX()
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const isDrawingRef = useRef(false)
  const hasResult = predictedDigit !== null
  const isCanvasLocked = phase !== 'write-test' || hasResult || isAnalyzing

  // postOfficeAiVariant가 'fail'로 바뀌는 순간 robot_squeak 한 번 재생
  useEffect(() => {
    if (postOfficeAiVariant === 'fail') {
      playSFX('robot_squeak', false, 0.50)
    }
  }, [postOfficeAiVariant, playSFX])

  const setCanvasNode = useCallback((canvas: HTMLCanvasElement | null) => {
    canvasRef.current = canvas
    if (canvas) prepareCanvas(canvas)
  }, [])

  useEffect(() => {
    if (canvasRef.current) prepareCanvas(canvasRef.current)
  }, [phase])

  useEffect(() => {
    setPredictedDigit(externalPredictedDigit)
  }, [externalPredictedDigit])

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
    if (isCanvasLocked) return

    const context = canvasRef.current?.getContext('2d')
    const point = getPoint(clientX, clientY)
    if (!context || !point) return

    context.lineWidth = STROKE_WIDTH
    isDrawingRef.current = true
    context.beginPath()
    context.moveTo(point.x, point.y)
    context.lineTo(point.x, point.y)
    context.stroke()
    setHasDrawing(true)
    playSFX('pencil_write', true, 0.6, { playbackRate: 0.82 })
  }

  const continueStroke = (clientX: number, clientY: number) => {
    if (isCanvasLocked || !isDrawingRef.current) return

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

  const clearCanvas = () => {
    endStroke()
    if (canvasRef.current) prepareCanvas(canvasRef.current)
    setHasDrawing(false)
    setIsAnalyzing(false)
    setPredictedDigit(null)
    playSFX('click', false, 0.35)
  }

  const canUseActions = !isAnalyzing && (phase === 'pad-intro' || hasDrawing || phase === 'result' || hasResult)
  const showActions = !isAnalyzing && (alwaysShowActions || canUseActions)
  const shouldRenderActions = !isAnalyzing && (showAction || phase !== 'result')
  const showPostOfficeAi = phase === 'result' || hasResult || isAnalyzing
  const postOfficeAiFrameSources = isAnalyzing
    ? [
        postOfficeBotPixelScan1Src,
        postOfficeBotPixelScan2Src,
        postOfficeBotPixelScan3Src,
        postOfficeBotPixelScan4Src,
      ]
    : postOfficeAiVariant === 'fail'
      ? [
          postOfficeBotPixelFail1Src,
          postOfficeBotPixelFail2Src,
          postOfficeBotPixelFail3Src,
          postOfficeBotPixelFail4Src,
        ]
      : [
          postOfficeBotPixelIdle1Src,
          postOfficeBotPixelIdle2Src,
          postOfficeBotPixelIdle3Src,
          postOfficeBotPixelIdle4Src,
        ]
  const postOfficeAiClassName = isAnalyzing ? 'is-scanning' : `is-${postOfficeAiVariant}`
  const actionLabel =
    phase === 'pad-intro'
      ? actionLabels.padIntro ?? `${targetDigit} 써보기`
      : hasResult || phase === 'result'
        ? actionLabels.next ?? '다음'
        : actionLabels.predict ?? 'AI에게 보여주기'

  const handlePrimaryAction = async () => {
    if (phase === 'pad-intro') {
      playSFX('click', false, 0.5)
      onComplete()
      return
    }

    if (hasResult || phase === 'result') {
      playSFX('click', false, 0.5)
      onComplete(predictedDigit ?? undefined, canvasRef.current?.toDataURL() ?? undefined)
      return
    }

    const canvas = canvasRef.current
    if (!canvas || !hasDrawing || isAnalyzing) return

    setIsAnalyzing(true)
    playSFX('mnist_scan', false, 0.65, { stopAfterMs: MIN_ANALYSIS_DURATION_MS })
    try {
      const [nextPredictedDigit] = await Promise.all([
        predictDigit(canvas),
        wait(MIN_ANALYSIS_DURATION_MS),
      ])
      if (nextPredictedDigit === null) {
        setIsAnalyzing(false)
        return
      }
      // baseline 단계에서 미학습 모델이 우연히 3을 맞히면 "AI가 멍청하다" 내러티브가
      // 깨진다. 정답 적중일 때만 5로 바꿔 일관된 헷갈림 인상을 유지.
      const resultDigit = forceTargetMisread && nextPredictedDigit === targetDigit ? 5 : nextPredictedDigit
      setPredictedDigit(resultDigit)
      const isCorrectPrediction = resultDigit === targetDigit
      // legacy: playSFX(isCorrectPrediction ? 'mnist_correct' : 'mnist_incorrect', false, isCorrectPrediction ? 0.7 : 0.42)
      playSFX(isCorrectPrediction ? 'mnist_correct' : 'discovery_fail_trumpet', false, isCorrectPrediction ? 0.7 : 0.58)
    } catch {
      return
    } finally {
      stopSFX('mnist_scan')
      setIsAnalyzing(false)
    }
  }

  useEffect(() => {
    if (phase !== 'write-test') return undefined
    if (hasResult) return undefined

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return
      if (event.code !== 'Enter' && event.code !== 'Space') return
      if (!isKeyboardSubmitTarget(event.target)) return

      event.preventDefault()
      void handlePrimaryAction()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handlePrimaryAction, hasResult, phase])

  return (
    <section
      className={`story-mnist-discovery-scene story-mnist-discovery-story-ui ${phase} ${className}`.trim()}
    >
      <div className="mnist-story-experience">
        <div className="mnist-story-workspace">
          <div
            className={`mnist-story-pad${isAnalyzing ? ' is-scanning' : ''}`}
            aria-label="손글씨 입력 영역"
          >
            {phase === 'write-test' ? (
              <canvas
                ref={setCanvasNode}
                className={`mnist-story-canvas ${isCanvasLocked ? 'is-locked' : ''}`}
                width={CANVAS_SIZE}
                height={CANVAS_SIZE}
                aria-label="손글씨 숫자 쓰기"
                aria-disabled={isCanvasLocked}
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
            {phase === 'result' && drawingDataUrl ? (
              <img
                className="mnist-story-submitted-drawing"
                src={drawingDataUrl}
                alt=""
                aria-hidden="true"
              />
            ) : null}
            {showPadExample && !isAnalyzing && !hasResult && phase !== 'result' ? (
              <div className="mnist-story-pad-placeholder">
              <strong className="mnist-story-digit-font-ongleip">{targetDigit}</strong>
            </div>
            ) : null}
          </div>
        </div>

        <aside className="mnist-story-guide">
          {showPostOfficeAi ? (
            <div className="mnist-story-postoffice-ai">
              <div
                className={`mnist-story-postoffice-sprite ${postOfficeAiClassName}`}
                aria-hidden="true"
              >
                {postOfficeAiFrameSources.map((source, index) => (
                  <img
                    key={source}
                    className={`mnist-story-postoffice-sprite-frame frame-${index + 1}`}
                    src={source}
                    alt=""
                    aria-hidden="true"
                  />
                ))}
              </div>
              <div
                className={`mnist-speech-bubble mnist-speech-bubble-left mnist-story-postoffice-bubble${isAnalyzing ? ' is-scanning' : ''}`}
                role="status"
              >
                <strong>
                  {isAnalyzing ? '살펴보는 중입니다.' : `이건 ${predictedDigit ?? targetDigit}입니다`}
                </strong>
              </div>
            </div>
          ) : (
            <div className="story-mnist-discovery-guide">
              <div className="mnist-speech-bubble mnist-speech-bubble-left story-mnist-discovery-coachmark" role="note">
                <strong>{coachmarkText}</strong>
              </div>
              <img src={guideChildPointLeftSrc} alt="" aria-hidden="true" />
            </div>
          )}

          {shouldRenderActions ? (
            <div
              className={`mnist-story-actions ${showActions ? 'is-visible' : ''}`}
              aria-hidden={!showActions}
            >
              <button
                type="button"
                className="mnist-story-action"
                disabled={!canUseActions}
                onClick={handlePrimaryAction}
              >
                {actionLabel}
              </button>

              {phase === 'write-test' && !hasResult ? (
                <button
                  type="button"
                  className="mnist-story-clear"
                  disabled={!canUseActions}
                  onClick={clearCanvas}
                >
                  {actionLabels.clear ?? '다시 쓰기'}
                </button>
              ) : null}
              {(hasResult || phase === 'result') && onRetry ? (
                <button
                  type="button"
                  className="mnist-story-clear"
                  disabled={!canUseActions}
                  onClick={onRetry}
                >
                  {actionLabels.retry ?? '한 번 더 써보기'}
                </button>
              ) : null}
            </div>
          ) : null}
        </aside>
      </div>
    </section>
  )
}
