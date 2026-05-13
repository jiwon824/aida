import { useEffect, useRef, useState, useCallback } from 'react'

import { MNIST_DIGIT_COUNT, MNIST_SAMPLES_PER_DIGIT } from '@/features/mnist/constants'
import MnistSampleEditor from '@/features/mnist/components/MnistSampleEditor'
import MnistSampleGallery from '@/features/mnist/components/MnistSampleGallery'
import MnistSamplePreviewDialog from '@/features/mnist/components/MnistSamplePreviewDialog'
import type { MnistMode, MnistSample, MnistTrainRun } from '@/features/mnist/types'
import {
  getMnistCollectionSamplesForGallery,
  getMnistCollectionSamplesForProgress,
} from '@/features/mnist/utils/mnistCollection'

const CANVAS_SIZE = 280
const STROKE_WIDTH = 18
const MNIST_SIZE = 28
const IS_DEV = import.meta.env.DEV
const IMBALANCE_MIN_TOTAL = 10
const IMBALANCE_MIN_DIGIT_COUNT = 5
const IMBALANCE_RATIO = 0.4

type MnistCollectScreenProps = {
  className?: string
  collected: MnistSample[]
  gallerySamples: MnistSample[]
  isRound2: boolean
  mode: MnistMode
  useRound2Design?: boolean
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

export default function MnistCollectScreen({
  className = '',
  collected,
  gallerySamples,
  isRound2,
  mode,
  useRound2Design = false,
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
  const [previewSample, setPreviewSample] = useState<MnistSample | null>(null)
  const [editingSample, setEditingSample] = useState<MnistSample | null>(null)

  const isChallenge = mode === 'challenge'
  const showsChallengeChrome = isChallenge && !useRound2Design

  const triggerRun = useCallback(() => {
    setIsRunning(true)
    setTimeout(() => setIsRunning(false), 1200)
  }, [])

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
  const allComplete = isChallenge
    ? totalCollected > 0
    : digitCounts.every((count) => count >= MNIST_SAMPLES_PER_DIGIT)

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
    const context = getContext()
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

    const currentCount = digitCounts[selectedDigit] ?? 0
    if (!isChallenge && currentCount + 1 >= MNIST_SAMPLES_PER_DIGIT) {
      const nextDigit = Array.from({ length: MNIST_DIGIT_COUNT }, (_, i) => (selectedDigit + 1 + i) % MNIST_DIGIT_COUNT)
        .find((digit) => (digitCounts[digit] ?? 0) < MNIST_SAMPLES_PER_DIGIT)
      if (nextDigit !== undefined) {
        setSelectedDigit(nextDigit)
      }
    }

    handleClear()
  }

  const updateEditingSample = async (patch: Pick<MnistSample, 'imageData' | 'label'>) => {
    if (!editingSample?.id) return
    await onUpdateSample(editingSample.id, { ...patch, updatedAt: Date.now() })
    setSelectedDigit(patch.label)
    setEditingSample(null)
  }

  const deleteSample = async (sample: MnistSample) => {
    if (!sample.id) return
    await onDeleteSample(sample.id)
    setPreviewSample(null)
  }

  const openEditor = (sample: MnistSample) => {
    setIsGalleryOpen(false)
    setPreviewSample(null)
    setEditingSample(sample)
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
            style={{ width: `${showsChallengeChrome ? Math.min(100, totalCollected * 10) : (totalCollected / totalTarget) * 100}%` }}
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
              onOpen={setPreviewSample}
              onDelete={deleteSample}
            />
            <button type="button" className="btn-confirm blue mnist-next-button" onClick={() => setIsGalleryOpen(false)}>
              닫기
            </button>
          </div>
        </div>
      )}

      {previewSample && (
        <MnistSamplePreviewDialog
          sample={previewSample}
          onClose={() => setPreviewSample(null)}
          onEdit={openEditor}
          onDelete={deleteSample}
        />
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
