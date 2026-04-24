/**
 * MNIST 데이터 수집 화면
 *
 * 좌: 캔버스 (숫자 그리기)
 * 우: 넘패드(0~9) + digit별 수집 카운터
 *
 * 사용처: ③ 데이터 수집, ⑦ 추가 데이터 수집
 */

import { useEffect, useRef, useState, useCallback } from 'react'

import { MNIST_DIGIT_COUNT, MNIST_SAMPLES_PER_DIGIT } from '@/features/mnist/constants'
import type { MnistSample } from '@/features/mnist/types'

const CANVAS_SIZE = 280
const STROKE_WIDTH = 18

type MnistCollectScreenProps = {
  collected: MnistSample[]
  isRound2: boolean
  onCollect: (sample: MnistSample) => void
  onComplete: () => void
}

export default function MnistCollectScreen({
  collected,
  isRound2,
  onCollect,
  onComplete,
}: MnistCollectScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isDrawingRef = useRef(false)
  const [selectedDigit, setSelectedDigit] = useState<number>(0)
  const [hasDrawing, setHasDrawing] = useState(false)
  const [isRunning, setIsRunning] = useState(false)

  const triggerRun = useCallback(() => {
    setIsRunning(true)
    setTimeout(() => setIsRunning(false), 1200)
  }, [])

  /** digit별 수집 현황 */
  const digitCounts = Array.from({ length: MNIST_DIGIT_COUNT }, (_, digit) =>
    collected.filter((s) => s.label === digit).length,
  )

  const totalCollected = collected.length
  const totalTarget = MNIST_DIGIT_COUNT * MNIST_SAMPLES_PER_DIGIT
  const allComplete = digitCounts.every((count) => count >= MNIST_SAMPLES_PER_DIGIT)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const context = canvas.getContext('2d')
    if (!context) return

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
    const scaleX = CANVAS_SIZE / rect.width
    const scaleY = CANVAS_SIZE / rect.height
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    }
  }

  const startStroke = (clientX: number, clientY: number) => {
    const context = getContext()
    const point = getPoint(clientX, clientY)
    if (!context || !point) return
    isDrawingRef.current = true
    context.beginPath()
    context.moveTo(point.x, point.y)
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

  const handleSave = () => {
    if (!hasDrawing || !canvasRef.current) return

    const context = canvasRef.current.getContext('2d')
    if (!context) return

    // 28×28로 리사이즈하여 Float32Array로 변환
    const offscreen = document.createElement('canvas')
    offscreen.width = 28
    offscreen.height = 28
    const offCtx = offscreen.getContext('2d')
    if (!offCtx) return

    offCtx.drawImage(canvasRef.current, 0, 0, 28, 28)
    const imageData = offCtx.getImageData(0, 0, 28, 28)
    const grayscale = new Float32Array(28 * 28)

    for (let i = 0; i < 28 * 28; i++) {
      // RGBA → grayscale (반전: 흰 배경=0, 검은 글씨=1)
      const r = imageData.data[i * 4]
      grayscale[i] = 1 - (r ?? 0) / 255
    }

    onCollect({
      imageData: grayscale,
      label: selectedDigit,
      collectedAt: Date.now(),
    })
    triggerRun()

    // 현재 digit이 10장 찼으면 다음 미완성 digit으로 자동 이동
    const currentCount = digitCounts[selectedDigit] ?? 0
    if (currentCount + 1 >= MNIST_SAMPLES_PER_DIGIT) {
      const nextDigit = Array.from({ length: 10 }, (_, i) => (selectedDigit + 1 + i) % 10)
        .find((d) => (digitCounts[d] ?? 0) < MNIST_SAMPLES_PER_DIGIT)
      if (nextDigit !== undefined) {
        setSelectedDigit(nextDigit)
      }
    }

    handleClear()
  }

  return (
    <div className="mnist-board">
      {/* 좌: 캔버스 */}
      <section className="mnist-panel mnist-draw-panel">
        <div className="mnist-panel-head">
          <div>
            <h2>숫자 그리기</h2>
          </div>
          {selectedDigit !== null && (
            <span className="mnist-badge">
              숫자 {selectedDigit} 그리기
            </span>
          )}
        </div>

        <div className="mnist-canvas-shell">
          <canvas
            ref={canvasRef}
            className="mnist-draw-canvas"
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            onMouseDown={(e) => startStroke(e.clientX, e.clientY)}
            onMouseMove={(e) => continueStroke(e.clientX, e.clientY)}
            onMouseUp={endStroke}
            onMouseLeave={endStroke}
            onTouchStart={(e) => {
              const touch = e.touches[0]
              if (touch) startStroke(touch.clientX, touch.clientY)
            }}
            onTouchMove={(e) => {
              e.preventDefault()
              const touch = e.touches[0]
              if (touch) continueStroke(touch.clientX, touch.clientY)
            }}
            onTouchEnd={endStroke}
          />
        </div>

        <div className="mnist-runner-track">
          {isRunning && <div className="mnist-runner" />}
        </div>

        <div className="mnist-action-row">
          <button
            type="button"
            className="btn-confirm blue mnist-action-button"
            onClick={handleClear}
          >
            다시 쓰기
          </button>
          <button
            type="button"
            className="btn-confirm mnist-action-button"
            onClick={handleSave}
            disabled={!hasDrawing || (digitCounts[selectedDigit] ?? 0) >= MNIST_SAMPLES_PER_DIGIT}
          >
            저장하기
          </button>
        </div>
      </section>

      {/* 우: 넘패드 + 수집 현황 */}
      <section className="mnist-panel mnist-collect-side">
        <div className="mnist-panel-head">
          <div>
            <h2>{isRound2 ? '추가 데이터 수집' : '데이터 수집'}</h2>
          </div>
          <span className="mnist-badge">
            {totalCollected} / {totalTarget}
          </span>
        </div>

        <div className="mnist-collect-progress-bar">
          <div
            className="mnist-collect-progress-fill"
            style={{ width: `${(totalCollected / totalTarget) * 100}%` }}
          />
        </div>

        <div className="mnist-note-card">
          <p>
            {isRound2
              ? '이번에는 다양한 스타일로 써보세요! 삐뚤게, 작게, 크게… 다양할수록 AI가 더 잘 배워요.'
              : '아래 숫자 버튼을 누른 뒤 그 숫자를 그려서 저장하세요. 0~9 각 10장이 필요해요!'}
          </p>
        </div>

        <div className="mnist-numpad">
          {Array.from({ length: 10 }, (_, digit) => {
            const count = digitCounts[digit] ?? 0
            const isFull = count >= MNIST_SAMPLES_PER_DIGIT
            const isSelected = selectedDigit === digit
            const fillPct = Math.min(100, (count / MNIST_SAMPLES_PER_DIGIT) * 100)

            return (
              <button
                key={digit}
                type="button"
                className={
                  'mnist-numpad-btn'
                  + (isSelected ? ' selected' : '')
                  + (isFull ? ' full' : '')
                }
                onClick={() => setSelectedDigit(digit)}
                disabled={isFull}
              >
                <span className="mnist-numpad-digit">{digit}</span>
                <span className="mnist-numpad-count">
                  {count}/{MNIST_SAMPLES_PER_DIGIT}
                </span>
                <div
                  className="mnist-numpad-fill"
                  style={{ width: `${fillPct}%` }}
                />
              </button>
            )
          })}
        </div>

        {allComplete && (
          <button
            type="button"
            className="btn-confirm mnist-next-button"
            onClick={onComplete}
          >
            수집 완료! 다음 단계로 →
          </button>
        )}
      </section>
    </div>
  )
}
