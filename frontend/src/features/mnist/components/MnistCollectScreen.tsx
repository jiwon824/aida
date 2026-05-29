import { useEffect, useRef, useState, useCallback } from 'react'

import postOfficeBotPixelIdle1Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_idle_1.webp'
import postOfficeBotPixelSuccess1Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_success_1.webp'
import postOfficeBotPixelSuccess2Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_success_2.webp'
import postOfficeBotPixelSuccess3Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_success_3.webp'
import postOfficeBotPixelSuccess4Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_success_4.webp'
import { MNIST_DIGIT_COUNT, MNIST_SAMPLES_PER_DIGIT } from '@/features/mnist/constants'
import MnistSampleEditor from '@/features/mnist/components/MnistSampleEditor'
import MnistSampleGallery from '@/features/mnist/components/MnistSampleGallery'
import type { MnistMode, MnistSample, MnistTrainRun } from '@/features/mnist/types'
import {
  getMnistCollectionSamplesForGallery,
  getMnistCollectionSamplesForProgress,
} from '@/features/mnist/utils/mnistCollection'
import { useSFX } from '@/features/story/shared/hooks/useSFX'

const CANVAS_SIZE = 280
const STROKE_WIDTH = 18
const MNIST_SIZE = 28
const IS_DEV = import.meta.env.DEV
const IMBALANCE_MIN_TOTAL = 10
const IMBALANCE_MIN_DIGIT_COUNT = 5
const IMBALANCE_RATIO = 0.4
const COLLECTION_PROGRESS_MILESTONES = [30, 50, 100, 200, 500, 1000]
const KIOSK_COLLECTION_MILESTONES = [30, 50, 80, 200, 500, 1000]
const BOT_SUCCESS_DURATION_MS = 1400
const BOT_BUBBLE_VISIBLE_MS = 4500
const BOT_BUBBLE_CYCLE_MS = 5000

const postOfficeBotSuccessFrames = [
  postOfficeBotPixelSuccess1Src,
  postOfficeBotPixelSuccess2Src,
  postOfficeBotPixelSuccess3Src,
  postOfficeBotPixelSuccess4Src,
]

const BOT_BUBBLE_MESSAGES = [
  '0~9를 골고루 모아주세요!',
  '많이 모을수록 똑똑해져요!',
  '같은 숫자도 다양하게!',
  '캔버스 중앙에 그려요!',
  'AI가 헷갈리는 숫자를 더!',
  '친구 글씨도 가르쳐줘요!',
]

function isKeyboardSubmitTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return true

  return !target.closest('input, textarea, select, button, [contenteditable="true"]')
}

type MnistCollectScreenProps = {
  className?: string
  collected: MnistSample[]
  gallerySamples: MnistSample[]
  isRound2: boolean
  mode: MnistMode
  useRound2Design?: boolean
  kioskLayout?: boolean
  isLoadingSamples?: boolean
  allowCompleteAnytime?: boolean
  trainRuns?: MnistTrainRun[]
  bestAccuracy?: number | null
  onCollect: (sample: MnistSample) => Promise<void> | void
  onUpdateSample: (id: string, patch: Partial<MnistSample>) => Promise<void> | void
  onDeleteSample: (id: string) => Promise<void> | void
  onComplete: () => void
}

function readCanvasAsSample(canvas: HTMLCanvasElement) {
  const offscreen = document.createElement('canvas')
  offscreen.width = MNIST_SIZE
  offscreen.height = MNIST_SIZE
  const offCtx = offscreen.getContext('2d')
  if (!offCtx) return null

  offCtx.drawImage(canvas, 0, 0, MNIST_SIZE, MNIST_SIZE)
  const imageData = offCtx.getImageData(0, 0, MNIST_SIZE, MNIST_SIZE)
  const grayscale = new Float32Array(MNIST_SIZE * MNIST_SIZE)

  for (let i = 0; i < MNIST_SIZE * MNIST_SIZE; i += 1) {
    grayscale[i] = 1 - (imageData.data[i * 4] ?? 0) / 255
  }

  return grayscale
}

function getNextCollectionGoal(collectedCount: number) {
  return (
    COLLECTION_PROGRESS_MILESTONES.find((milestone) => collectedCount < milestone)
    ?? Math.ceil((collectedCount + 1) / 100) * 100
  )
}

function getKioskCollectionGoal(collectedCount: number) {
  return (
    KIOSK_COLLECTION_MILESTONES.find((milestone) => collectedCount < milestone)
    ?? Math.ceil((collectedCount + 1) / 100) * 100
  )
}

export default function MnistCollectScreen({
  className = '',
  collected,
  gallerySamples,
  isRound2,
  mode,
  useRound2Design = false,
  kioskLayout = false,
  isLoadingSamples = false,
  allowCompleteAnytime = false,
  trainRuns = [],
  bestAccuracy,
  onCollect,
  onUpdateSample,
  onDeleteSample,
  onComplete,
}: MnistCollectScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isDrawingRef = useRef(false)
  const [selectedDigit, setSelectedDigit] = useState(0)
  const [hasDrawing, setHasDrawing] = useState(false)
  const [isRunning, setIsRunning] = useState(false)
  const [isGalleryOpen, setIsGalleryOpen] = useState(false)
  const [editingSample, setEditingSample] = useState<MnistSample | null>(null)
  const { playSFX } = useSFX()

  const isChallenge = mode === 'challenge'
  const showsChallengeChrome = isChallenge && !useRound2Design && !kioskLayout
  // kioskLayout이 켜지면 챌린지 모드여도 "숫자당 3장, 30장 목표, 자동 진행"으로 동작
  const useFixedTarget = !isChallenge || kioskLayout

  const triggerRun = useCallback(() => {
    setIsRunning(true)
    setTimeout(() => setIsRunning(false), 1200)
  }, [])

  const botIdleRef = useRef<HTMLDivElement>(null)
  const botSuccessRef = useRef<HTMLDivElement>(null)
  const botSuccessTimerRef = useRef<number | null>(null)

  const triggerBotSuccess = useCallback(() => {
    const idleEl = botIdleRef.current
    const successEl = botSuccessRef.current
    if (!idleEl || !successEl) return

    if (botSuccessTimerRef.current) {
      window.clearTimeout(botSuccessTimerRef.current)
    }

    idleEl.classList.add('is-hidden')
    // remove → force reflow → re-add 로 CSS 애니메이션을 처음부터 다시 재생
    successEl.classList.remove('is-playing')
    void successEl.offsetWidth
    successEl.classList.add('is-playing')

    botSuccessTimerRef.current = window.setTimeout(() => {
      botIdleRef.current?.classList.remove('is-hidden')
      botSuccessRef.current?.classList.remove('is-playing')
      botSuccessTimerRef.current = null
    }, BOT_SUCCESS_DURATION_MS)
  }, [])

  useEffect(() => {
    return () => {
      if (botSuccessTimerRef.current) {
        window.clearTimeout(botSuccessTimerRef.current)
      }
    }
  }, [])

  const [botBubbleMessage, setBotBubbleMessage] = useState<string | null>(null)
  const [loadingDotCount, setLoadingDotCount] = useState(1)

  useEffect(() => {
    if (!isLoadingSamples) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoadingDotCount(1)
      return
    }
    const intervalId = window.setInterval(() => {
      setLoadingDotCount((prev) => (prev % 3) + 1)
    }, 400)
    return () => window.clearInterval(intervalId)
  }, [isLoadingSamples])

  useEffect(() => {
    if (!kioskLayout) return
    let hideTimerId: number | null = null

    const showRandomMessage = () => {
      if (hideTimerId) window.clearTimeout(hideTimerId)
      const message =
        BOT_BUBBLE_MESSAGES[Math.floor(Math.random() * BOT_BUBBLE_MESSAGES.length)]
      setBotBubbleMessage(message)
      hideTimerId = window.setTimeout(() => {
        setBotBubbleMessage(null)
        hideTimerId = null
      }, BOT_BUBBLE_VISIBLE_MS)
    }

    showRandomMessage()
    const intervalId = window.setInterval(showRandomMessage, BOT_BUBBLE_CYCLE_MS)

    return () => {
      if (hideTimerId) window.clearTimeout(hideTimerId)
      window.clearInterval(intervalId)
      setBotBubbleMessage(null)
    }
  }, [kioskLayout])

  const progressSamples = getMnistCollectionSamplesForProgress({
    collected,
    gallerySamples,
    mode,
  })
  const visibleGallerySamples = getMnistCollectionSamplesForGallery({
    collected,
    gallerySamples,
    mode,
  })
  const digitCounts = Array.from({ length: MNIST_DIGIT_COUNT }, (_, digit) =>
    progressSamples.filter((sample) => sample.label === digit).length,
  )

  const totalCollected = progressSamples.length
  const mostCollectedDigit = digitCounts.reduce(
    (maxDigit, count, digit) => (count > (digitCounts[maxDigit] ?? 0) ? digit : maxDigit),
    0,
  )
  const mostCollectedCount = digitCounts[mostCollectedDigit] ?? 0
  const hasImbalanceWarning =
    isChallenge
    && totalCollected >= IMBALANCE_MIN_TOTAL
    && mostCollectedCount >= IMBALANCE_MIN_DIGIT_COUNT
    && mostCollectedCount / totalCollected >= IMBALANCE_RATIO
  const latestTrainRun = trainRuns.at(-1)
  const bestTrainRun = trainRuns
    .filter((run) => run.accuracy !== null)
    .sort((left, right) => (right.accuracy ?? 0) - (left.accuracy ?? 0))[0]
  const bestDisplayAccuracy =
    bestAccuracy === null || bestAccuracy === undefined
      ? bestTrainRun?.accuracy
      : Math.max(bestAccuracy, bestTrainRun?.accuracy ?? bestAccuracy)
  const totalTarget = MNIST_DIGIT_COUNT * MNIST_SAMPLES_PER_DIGIT
  const nextCollectionGoal = getNextCollectionGoal(totalCollected)
  const collectionProgressGoal = useFixedTarget ? totalTarget : nextCollectionGoal
  const collectionProgressPct =
    collectionProgressGoal > 0
      ? Math.min(100, (totalCollected / collectionProgressGoal) * 100)
      : 0
  const kioskCollectionGoal = getKioskCollectionGoal(totalCollected)
  const kioskProgressPct =
    kioskCollectionGoal > 0
      ? Math.min(100, (totalCollected / kioskCollectionGoal) * 100)
      : 0
  const allComplete = allowCompleteAnytime
    || (useFixedTarget
      ? digitCounts.every((count) => count >= MNIST_SAMPLES_PER_DIGIT)
      : totalCollected > 0)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)
    context.lineWidth = STROKE_WIDTH
    context.lineCap = 'round'
    context.lineJoin = 'round'
    context.strokeStyle = '#111111'
  }, [])

  const getContext = () => canvasRef.current?.getContext('2d') ?? null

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
    canvasRef.current?.focus({ preventScroll: true })

    const context = getContext()
    const point = getPoint(clientX, clientY)
    if (!context || !point) return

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
    const context = getContext()
    const point = getPoint(clientX, clientY)
    if (!context || !point) return

    context.lineTo(point.x, point.y)
    context.stroke()
  }

  const endStroke = () => {
    isDrawingRef.current = false
  }

  const handleClear = () => {
    const context = getContext()
    if (!context) return

    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)
    context.beginPath()
    endStroke()
    setHasDrawing(false)
  }

  const handleSave = async () => {
    if (!hasDrawing || !canvasRef.current) return
    // 튜토리얼 모드만 숫자당 3장 상한을 강제. 챌린지(키오스크)는 계속 데이터 생성 가능
    if (!isChallenge && (digitCounts[selectedDigit] ?? 0) >= MNIST_SAMPLES_PER_DIGIT) return

    const imageData = readCanvasAsSample(canvasRef.current)
    if (!imageData) return

    await onCollect({
      imageData,
      label: selectedDigit,
      sourceMode: mode,
      collectedAt: Date.now(),
    })

    triggerRun()
    triggerBotSuccess()

    const currentCount = digitCounts[selectedDigit] ?? 0
    // 최초로 3장을 채운 순간에만 다음 숫자로 자동 진행. 이후 추가 제출은 현재 숫자에 머무름
    if (useFixedTarget && currentCount + 1 === MNIST_SAMPLES_PER_DIGIT) {
      const nextDigit = Array.from({ length: MNIST_DIGIT_COUNT }, (_, i) => (selectedDigit + 1 + i) % MNIST_DIGIT_COUNT)
        .find((digit) => (digitCounts[digit] ?? 0) < MNIST_SAMPLES_PER_DIGIT)
      if (nextDigit !== undefined) {
        setSelectedDigit(nextDigit)
      }
    }

    handleClear()
  }

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return
      if (event.code !== 'Enter' && event.code !== 'Space') return
      if (!isKeyboardSubmitTarget(event.target)) return
      if (isGalleryOpen || editingSample) return

      event.preventDefault()
      void handleSave()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [editingSample, handleSave, isGalleryOpen])

  const updateEditingSample = async (patch: Pick<MnistSample, 'imageData' | 'label'>) => {
    if (!editingSample?.id) return
    await onUpdateSample(editingSample.id, { ...patch, updatedAt: Date.now() })
    setSelectedDigit(patch.label)
    setEditingSample(null)
  }

  const deleteSample = async (sample: MnistSample) => {
    if (!sample.id) return
    await onDeleteSample(sample.id)
  }

  const sharedDialogs = (
    <>
      {isGalleryOpen && (
        <div className="mnist-dialog-backdrop" role="presentation">
          <div className="mnist-dialog mnist-sample-gallery-dialog" role="dialog" aria-modal="true">
            <MnistSampleGallery
              samples={visibleGallerySamples}
              selectedDigit={selectedDigit}
              onSelectDigit={setSelectedDigit}
              onOpen={() => {
                /* 수정 갤러리에서 사진 클릭은 의도적으로 무동작 */
              }}
              onDelete={deleteSample}
            />
            <button
              type="button"
              className="mnist-sample-gallery-close-kiosk"
              onClick={() => setIsGalleryOpen(false)}
            >
              닫기
            </button>
          </div>
        </div>
      )}

      {editingSample && (
        <MnistSampleEditor
          sample={editingSample}
          onCancel={() => setEditingSample(null)}
          onSave={updateEditingSample}
        />
      )}
    </>
  )

  if (kioskLayout) {
    return (
      <>
        <div className={['mnist-collect-kiosk', className].filter(Boolean).join(' ')}>
          {isLoadingSamples && (
            <div className="mnist-collect-kiosk-loading" role="status" aria-live="polite">
              <span className="mnist-collect-kiosk-loading-text">
                저장된 숫자 불러오는 중{'.'.repeat(loadingDotCount)}
              </span>
            </div>
          )}
          <div className="mnist-collect-kiosk-left">
            <div className="mnist-collect-kiosk-left-top">
              <header className="mnist-collect-kiosk-header" aria-live="polite">
                <span className="mnist-collect-kiosk-tag-label">숫자 이름표</span>
                <strong className="mnist-collect-kiosk-tag-digit">{selectedDigit}</strong>
              </header>

              <div className="mnist-collect-kiosk-canvas-shell">
              <span className="mnist-collect-kiosk-grid mnist-collect-kiosk-grid-h" aria-hidden="true" />
              <span className="mnist-collect-kiosk-grid mnist-collect-kiosk-grid-v" aria-hidden="true" />
              <span className="mnist-collect-kiosk-grid mnist-collect-kiosk-grid-d1" aria-hidden="true" />
              <span className="mnist-collect-kiosk-grid mnist-collect-kiosk-grid-d2" aria-hidden="true" />
              <canvas
                ref={canvasRef}
                className="mnist-collect-kiosk-canvas"
                width={CANVAS_SIZE}
                height={CANVAS_SIZE}
                tabIndex={-1}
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
            </div>
            </div>

            <div className="mnist-collect-kiosk-actions">
              <button
                type="button"
                className="mnist-collect-kiosk-clear"
                onClick={handleClear}
              >
                지우기
              </button>
              <button
                type="button"
                className="mnist-collect-kiosk-save"
                onClick={handleSave}
                disabled={!hasDrawing}
              >
                제출하기
              </button>
            </div>
          </div>

          <div className="mnist-collect-kiosk-right">
            <div className="mnist-collect-kiosk-bot-area">
              <div
                className={`mnist-collect-kiosk-bot-bubble${botBubbleMessage !== null ? ' is-visible' : ''}`}
                aria-hidden="true"
              >
                {/* null일 때도 line-box 높이를 유지하기 위해 nbsp 사용 (bot 위치 흔들림 방지) */}
                {botBubbleMessage ?? ' '}
              </div>
              <div className="mnist-collect-kiosk-bot" aria-hidden="true">
              <div ref={botIdleRef} className="mnist-collect-kiosk-bot-idle">
                <img
                  className="mnist-collect-kiosk-bot-idle-frame"
                  src={postOfficeBotPixelIdle1Src}
                  alt=""
                />
              </div>
              <div ref={botSuccessRef} className="mnist-collect-kiosk-bot-success">
                {postOfficeBotSuccessFrames.map((source, index) => (
                  <img
                    key={source}
                    className={`mnist-story-postoffice-sprite-frame frame-${index + 1}`}
                    src={source}
                    alt=""
                  />
                ))}
              </div>
              </div>
            </div>

            <div className="mnist-collect-kiosk-right-bottom">
            <div className="mnist-collect-kiosk-numpad" role="group" aria-label="숫자 선택">
              {Array.from({ length: MNIST_DIGIT_COUNT }, (_, digit) => {
                const count = digitCounts[digit] ?? 0
                const isFull = count >= MNIST_SAMPLES_PER_DIGIT
                const isEmpty = count === 0
                const isSelected = selectedDigit === digit
                const stateClass = isSelected
                  ? ' is-selected'
                  : isFull
                    ? ' is-full'
                    : isEmpty
                      ? ' is-empty'
                      : ''
                return (
                  <button
                    key={digit}
                    type="button"
                    className={`mnist-collect-kiosk-numpad-btn${stateClass}`}
                    onClick={() => {
                      setSelectedDigit(digit)
                      handleClear()
                    }}
                  >
                    <span className="mnist-collect-kiosk-numpad-digit">{digit}</span>
                    <span className="mnist-collect-kiosk-numpad-count">
                      {count}장
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="mnist-collect-kiosk-footer">
              <div className="mnist-collect-kiosk-progress">
                <div className="mnist-collect-kiosk-progress-head">
                  <span>수집한 카드 {totalCollected}장</span>
                  <span>목표 {kioskCollectionGoal}장</span>
                </div>
                <div className="mnist-collect-kiosk-progress-bar">
                  <div className="mnist-collect-kiosk-progress-fill" style={{ width: `${kioskProgressPct}%` }} />
                </div>
              </div>
              <button
                type="button"
                className="mnist-collect-kiosk-gallery-btn"
                onClick={() => setIsGalleryOpen(true)}
              >
                수정하기
              </button>
            </div>

            <button
              type="button"
              className="mnist-collect-kiosk-finish"
              onClick={onComplete}
              disabled={!allComplete}
            >
              학습하러 가기
            </button>
            </div>
          </div>
        </div>
        {sharedDialogs}
      </>
    )
  }

  return (
    <div className={['mnist-board mnist-collect-board', className].filter(Boolean).join(' ')}>
      <section className="mnist-panel mnist-draw-panel">
        <div className="mnist-panel-head">
          <div>
            <h2>숫자 손글씨 쓰기</h2>
          </div>
          <span className="mnist-badge">지금 쓰는 숫자 {selectedDigit}</span>
        </div>

        <div className="mnist-canvas-shell">
          <canvas
            ref={canvasRef}
            className="mnist-draw-canvas"
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            tabIndex={-1}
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
        </div>

        <div className="mnist-runner-track">
          {isRunning && <div className="mnist-runner" />}
        </div>

        <div className="mnist-action-row">
          <button type="button" className="btn-confirm blue mnist-action-button" onClick={handleClear}>
            지우기
          </button>
          <button
            type="button"
            className="btn-confirm mnist-action-button"
            onClick={handleSave}
            disabled={!hasDrawing || (!isChallenge && (digitCounts[selectedDigit] ?? 0) >= MNIST_SAMPLES_PER_DIGIT)}
          >
            저장하기
          </button>
        </div>
      </section>

      <section className="mnist-panel mnist-collect-side">
        <div className="mnist-panel-head">
          <div>
            <h2>{showsChallengeChrome ? '도전 데이터 모으기' : isRound2 ? '추가 손글씨 모으기' : '손글씨 모으기'}</h2>
          </div>
          <span className="mnist-badge">
            {showsChallengeChrome ? `${totalCollected}장` : `${totalCollected} / ${totalTarget}`}
          </span>
        </div>

        <div className="mnist-collect-progress-bar">
          <div
            className="mnist-collect-progress-fill"
            style={{ width: `${collectionProgressPct}%` }}
          />
        </div>

        <div className="mnist-note-card">
          <p>
            {showsChallengeChrome
              ? '도전 모드에서는 숫자별 제한 없이 손글씨를 계속 모을 수 있어요. 한 숫자만 너무 많이 넣으면 AI가 치우쳐 배울 수 있어요.'
              : `각 숫자를 ${MNIST_SAMPLES_PER_DIGIT}장씩 모아 AI가 내 손글씨를 배울 수 있게 해보세요. 이미 다 모은 숫자도 눌러서 다시 확인할 수 있어요.`}
          </p>
        </div>

        {showsChallengeChrome && (
          <div className="mnist-challenge-loop-card">
            <div>
              <span>학습 횟수</span>
              <strong>{trainRuns.length}회</strong>
            </div>
            <div>
              <span>최근 정확도</span>
              <strong>{latestTrainRun?.accuracy !== null && latestTrainRun?.accuracy !== undefined ? `${(latestTrainRun.accuracy * 100).toFixed(1)}%` : '-'}</strong>
            </div>
            <div>
              <span>최고 정확도</span>
              <strong>{bestDisplayAccuracy !== null && bestDisplayAccuracy !== undefined ? `${(bestDisplayAccuracy * 100).toFixed(1)}%` : '-'}</strong>
            </div>
          </div>
        )}

        {hasImbalanceWarning && (
          <div className="mnist-balance-warning" role="alert">
            <strong>{mostCollectedDigit} 손글씨가 너무 많아요.</strong>
            <p>여러 숫자를 골고루 모아야 AI가 더 안정적으로 배울 수 있어요.</p>
          </div>
        )}

        <div className="mnist-numpad">
          {Array.from({ length: MNIST_DIGIT_COUNT }, (_, digit) => {
            const count = digitCounts[digit] ?? 0
            const isFull = !isChallenge && count >= MNIST_SAMPLES_PER_DIGIT
            const isSelected = selectedDigit === digit
            const fillPct = showsChallengeChrome ? 100 : Math.min(100, (count / MNIST_SAMPLES_PER_DIGIT) * 100)

            return (
              <button
                key={digit}
                type="button"
                className={
                  'mnist-numpad-btn'
                  + (isSelected ? ' selected' : '')
                  + (isFull ? ' full' : '')
                }
                onClick={() => {
                  setSelectedDigit(digit)
                  handleClear()
                }}
              >
                <span className="mnist-numpad-digit">{digit}</span>
                <span className="mnist-numpad-count">
                   {showsChallengeChrome ? `${count}장` : `${count}/${MNIST_SAMPLES_PER_DIGIT}`}
                </span>
                <div className="mnist-numpad-fill" style={{ width: `${fillPct}%` }} />
              </button>
            )
          })}
        </div>

        {allComplete && (
          <button type="button" className="btn-confirm mnist-next-button" onClick={onComplete}>
             {showsChallengeChrome ? '학습하러 가기' : '수집 완료! 다음 단계로'}
          </button>
        )}
        {IS_DEV && !allComplete && (
          <button type="button" className="btn-confirm blue mnist-next-button" onClick={onComplete}>
            개발용 건너뛰기
          </button>
        )}
      </section>

      <div className="mnist-collect-gallery-row">
        <section className="mnist-panel mnist-sample-summary">
          <div>
            <h2>내가 쓴 손글씨</h2>
            <p>숫자 {selectedDigit} 손글씨 {digitCounts[selectedDigit] ?? 0}장 · 전체 {totalCollected}장</p>
          </div>
          <button type="button" className="btn-confirm mnist-next-button" onClick={() => setIsGalleryOpen(true)}>
            모아보기
          </button>
        </section>
      </div>

      {isGalleryOpen && (
        <div className="mnist-dialog-backdrop" role="presentation">
          <div className="mnist-dialog mnist-sample-gallery-dialog" role="dialog" aria-modal="true">
            <MnistSampleGallery
              samples={visibleGallerySamples}
              selectedDigit={selectedDigit}
              onSelectDigit={setSelectedDigit}
              onOpen={() => {
                /* 수정 갤러리에서 사진 클릭은 의도적으로 무동작 */
              }}
              onDelete={deleteSample}
            />
            <button type="button" className="btn-confirm blue mnist-next-button" onClick={() => setIsGalleryOpen(false)}>
              닫기
            </button>
          </div>
        </div>
      )}

      {editingSample && (
        <MnistSampleEditor
          sample={editingSample}
          onCancel={() => setEditingSample(null)}
          onSave={updateEditingSample}
        />
      )}
    </div>
  )
}
