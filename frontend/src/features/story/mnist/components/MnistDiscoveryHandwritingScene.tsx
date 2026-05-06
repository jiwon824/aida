import { useCallback, useEffect, useRef, useState } from 'react'

import guideChildPointLeftSrc from '@/assets/sprites/common/guide-child-point-left.webp'
import './../../../mnist/components/MnistStoryExperience.css'

export type MnistDiscoveryHandwritingPhase = 'pad-intro' | 'write-test'

type MnistDiscoveryHandwritingSceneProps = {
  phase: MnistDiscoveryHandwritingPhase
  onComplete: () => void
}

const TARGET_DIGIT = 3
const CANVAS_SIZE = 320
const STROKE_WIDTH = 16
const coachmarkText = '회색 3을 따라 써보자.'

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
}: MnistDiscoveryHandwritingSceneProps) {
  const [hasDrawing, setHasDrawing] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const isDrawingRef = useRef(false)

  const setCanvasNode = useCallback((canvas: HTMLCanvasElement | null) => {
    canvasRef.current = canvas
    if (canvas) prepareCanvas(canvas)
  }, [])

  useEffect(() => {
    if (canvasRef.current) prepareCanvas(canvasRef.current)
  }, [phase])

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
    if (canvasRef.current) prepareCanvas(canvasRef.current)
    setHasDrawing(false)
  }

  const showActions = phase === 'pad-intro' || hasDrawing

  return (
    <section
      className={`story-mnist-discovery-scene story-mnist-discovery-story-ui ${phase}`}
    >
      <div className="mnist-story-experience">
        <div className="mnist-story-workspace">
          <div className="mnist-story-pad" aria-label="손글씨 입력 영역">
            {phase === 'write-test' ? (
              <canvas
                ref={setCanvasNode}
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
            ) : null}
            <div className="mnist-story-pad-placeholder">
              <strong className="mnist-story-digit-font-ongleip">{TARGET_DIGIT}</strong>
            </div>
          </div>
        </div>

        <aside className="mnist-story-guide">
          <div className="story-mnist-discovery-guide">
            <img src={guideChildPointLeftSrc} alt="" aria-hidden="true" />
            <div className="story-mnist-discovery-coachmark" role="note">
              <strong>{coachmarkText}</strong>
            </div>
          </div>

          <div
            className={`mnist-story-actions ${showActions ? 'is-visible' : ''}`}
            aria-hidden={!showActions}
          >
            <button
              type="button"
              className="mnist-story-action"
              disabled={!showActions}
              onClick={onComplete}
            >
              {phase === 'pad-intro' ? '3 써보기' : 'AI에게 보여주기'}
            </button>

            {phase === 'write-test' ? (
              <button
                type="button"
                className="mnist-story-clear"
                disabled={!showActions}
                onClick={clearCanvas}
              >
                다시 쓰기
              </button>
            ) : null}
          </div>
        </aside>
      </div>
    </section>
  )
}
