import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'

const CANVAS_SIZE = 280
const STROKE_WIDTH = 18

export type MnistGameCanvasHandle = {
  clear: () => void
  getCanvas: () => HTMLCanvasElement | null
  isEmpty: () => boolean
}

const MnistGameCanvas = forwardRef<MnistGameCanvasHandle>(function MnistGameCanvas(_props, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isDrawingRef = useRef(false)
  const hasDrawnRef = useRef(false)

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

  useImperativeHandle(
    ref,
    () => ({
      clear: () => {
        const context = canvasRef.current?.getContext('2d')
        if (!context) return
        context.fillStyle = '#ffffff'
        context.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)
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

    isDrawingRef.current = true
    hasDrawnRef.current = true
    context.beginPath()
    context.moveTo(point.x, point.y)
    context.lineTo(point.x, point.y)
    context.stroke()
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
