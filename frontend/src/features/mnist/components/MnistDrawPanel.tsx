import { useEffect, useRef } from 'react'

const CANVAS_SIZE = 280
const STROKE_WIDTH = 18

type MnistDrawPanelProps = {
  isModelReady: boolean
  isPredicting: boolean
  guideSteps: string[]
  predictLabel?: string
  predictingLabel?: string
  showTips?: boolean
  title?: string
  onClear: () => void
  onDrawChange: (hasDrawing: boolean) => void
  onPredict: (canvas: HTMLCanvasElement) => void
}

export default function MnistDrawPanel({
  guideSteps,
  isModelReady,
  isPredicting,
  predictLabel = '예측하기',
  predictingLabel = '예측 중...',
  showTips = true,
  title = '숫자 그리기',
  onClear,
  onDrawChange,
  onPredict,
}: MnistDrawPanelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isDrawingRef = useRef(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return
    }

    const context = canvas.getContext('2d')
    if (!context) {
      return
    }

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
    if (!canvas) {
      return null
    }

    const rect = canvas.getBoundingClientRect()

    return {
      x: ((clientX - rect.left) / rect.width) * CANVAS_SIZE,
      y: ((clientY - rect.top) / rect.height) * CANVAS_SIZE,
    }
  }

  const startStroke = (clientX: number, clientY: number) => {
    const context = getContext()
    const point = getPoint(clientX, clientY)
    if (!context || !point) {
      return
    }

    isDrawingRef.current = true
    context.beginPath()
    context.moveTo(point.x, point.y)
    context.lineTo(point.x, point.y)
    context.stroke()
    onDrawChange(true)
  }

  const continueStroke = (clientX: number, clientY: number) => {
    if (!isDrawingRef.current) {
      return
    }

    const context = getContext()
    const point = getPoint(clientX, clientY)
    if (!context || !point) {
      return
    }

    context.lineTo(point.x, point.y)
    context.stroke()
    onDrawChange(true)
  }

  const endStroke = () => {
    isDrawingRef.current = false
  }

  const handleClear = () => {
    const context = getContext()
    if (!context) {
      return
    }

    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)
    context.beginPath()
    endStroke()
    onClear()
  }

  const handlePredict = () => {
    if (!canvasRef.current) {
      return
    }

    onPredict(canvasRef.current)
  }

  return (
    <section className="mnist-panel mnist-draw-panel">
      <div className="mnist-panel-head">
        <div>
          <h2>{title}</h2>
        </div>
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
            if (!touch) {
              return
            }

            startStroke(touch.clientX, touch.clientY)
          }}
          onTouchMove={(event) => {
            const touch = event.touches[0]
            if (!touch) {
              return
            }

            continueStroke(touch.clientX, touch.clientY)
          }}
          onTouchEnd={endStroke}
        />
      </div>

      <div className="mnist-action-row">
        <button type="button" className="btn-confirm blue mnist-action-button" onClick={handleClear}>
          다시 쓰기
        </button>
        <button
          type="button"
          className="btn-confirm mnist-action-button"
          onClick={handlePredict}
          disabled={!isModelReady || isPredicting}
        >
          {isPredicting ? predictingLabel : predictLabel}
        </button>
      </div>

      {showTips && (
        <div className="mnist-tip-box">
          <p className="mnist-tip-title">팁</p>
          <ul className="mnist-tip-list">
            {guideSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
