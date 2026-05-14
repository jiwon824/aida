import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'

import { useSFX } from '@/features/story/shared/hooks/useSFX'

const CANVAS_SIZE = 280
const STROKE_WIDTH = 18
const PLACEHOLDER_COLOR = '#d4c8a8'
const PLACEHOLDER_LINES = ['숫자를', '그려주세요.']

function drawPlaceholder(context: CanvasRenderingContext2D) {
  context.save()
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)
  context.fillStyle = PLACEHOLDER_COLOR
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.font = 'bold 32px "DungGeunMo", system-ui, sans-serif'
  const lineHeight = 42
  const startY = CANVAS_SIZE / 2 - ((PLACEHOLDER_LINES.length - 1) * lineHeight) / 2
  PLACEHOLDER_LINES.forEach((line, i) => {
    context.fillText(line, CANVAS_SIZE / 2, startY + i * lineHeight)
  })
  context.restore()
}

export type MnistGameCanvasHandle = {
  clear: () => void
  getCanvas: () => HTMLCanvasElement | null
  isEmpty: () => boolean
}

const MnistGameCanvas = forwardRef<MnistGameCanvasHandle>(function MnistGameCanvas(_props, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isDrawingRef = useRef(false)
  const hasDrawnRef = useRef(false)
  const { playSFX } = useSFX()

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    drawPlaceholder(context)
    context.lineWidth = STROKE_WIDTH
    context.lineCap = 'round'
    context.lineJoin = 'round'
    context.strokeStyle = '#111111'
  }, [])

  useImperativeHandle(
    ref,
    () => ({
      clear: () => {
        const context = canvasRef.current?.getContext('2d')
        if (!context) return
        drawPlaceholder(context)
        context.lineWidth = STROKE_WIDTH
        context.lineCap = 'round'
        context.lineJoin = 'round'
        context.strokeStyle = '#111111'
        hasDrawnRef.current = false
      },
      getCanvas: () => canvasRef.current,
      isEmpty: () => !hasDrawnRef.current,
    }),
    [],
  )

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

    // 첫 획에서 placeholder 텍스트 지우기
    if (!hasDrawnRef.current) {
      context.save()
      context.fillStyle = '#ffffff'
      context.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)
      context.restore()
    }

    isDrawingRef.current = true
    hasDrawnRef.current = true
    context.beginPath()
    context.moveTo(point.x, point.y)
    context.lineTo(point.x, point.y)
    context.stroke()
    playSFX('pencil_write', false, 0.6, { playbackRate: 0.82, stopAfterMs: 520 })
  }

  const continueStroke = (clientX: number, clientY: number) => {
    if (!isDrawingRef.current) return
    const context = canvasRef.current?.getContext('2d')
    const point = getPoint(clientX, clientY)
    if (!context || !point) return

    context.lineTo(point.x, point.y)
    context.stroke()
  }

  const endStroke = () => {
    isDrawingRef.current = false
  }

  return (
    <canvas
      ref={canvasRef}
      className="mnist-game-canvas"
      width={CANVAS_SIZE}
      height={CANVAS_SIZE}
      onMouseDown={(event) => startStroke(event.clientX, event.clientY)}
      onMouseMove={(event) => continueStroke(event.clientX, event.clientY)}
      onMouseUp={endStroke}
      onMouseLeave={endStroke}
      onTouchStart={(event) => {
        event.preventDefault()
        const touch = event.touches[0]
        if (touch) startStroke(touch.clientX, touch.clientY)
      }}
      onTouchMove={(event) => {
        event.preventDefault()
        const touch = event.touches[0]
        if (touch) continueStroke(touch.clientX, touch.clientY)
      }}
      onTouchEnd={endStroke}
    />
  )
})

export default MnistGameCanvas
