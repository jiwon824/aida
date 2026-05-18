import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from 'react'

import { useSFX } from '@/features/story/shared/hooks/useSFX'

const CANVAS_SIZE = 280
const STROKE_WIDTH = 18

type MnistStoryTestPadProps = {
  isPredicting: boolean
  isDisabled?: boolean
  isSubmitDisabled?: boolean
  onDrawChange: (hasDrawing: boolean) => void
  onPredict: (canvas: HTMLCanvasElement) => void
}

function isKeyboardSubmitTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return true

  return !target.closest('input, textarea, select, button, [contenteditable="true"]')
}

export type MnistStoryTestPadHandle = {
  clear: () => void
  predict: () => void
}

const MnistStoryTestPad = forwardRef<MnistStoryTestPadHandle, MnistStoryTestPadProps>(function MnistStoryTestPad({
  isDisabled = false,
  isSubmitDisabled = false,
  isPredicting,
  onDrawChange,
  onPredict,
}, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isDrawingRef = useRef(false)
  const { playSFX, stopSFX } = useSFX()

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
    if (isDisabled) return

    const context = getContext()
    const point = getPoint(clientX, clientY)
    if (!context || !point) return

    isDrawingRef.current = true
    context.beginPath()
    context.moveTo(point.x, point.y)
    context.lineTo(point.x, point.y)
    context.stroke()
    onDrawChange(true)
    playSFX('pencil_write', false, 0.6, { playbackRate: 0.82, stopAfterMs: 520 })
  }

  const continueStroke = (clientX: number, clientY: number) => {
    if (!isDrawingRef.current) return

    const context = getContext()
    const point = getPoint(clientX, clientY)
    if (!context || !point) return

    context.lineTo(point.x, point.y)
    context.stroke()
    onDrawChange(true)
  }

  const endStroke = () => {
    isDrawingRef.current = false
    stopSFX('pencil_write')
  }

  const handleClear = () => {
    const context = getContext()
    if (!context) return

    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)
    context.beginPath()
    endStroke()
    onDrawChange(false)
  }

  const handlePredict = useCallback(() => {
    if (isDisabled) return
    if (isSubmitDisabled) return
    if (isPredicting) return
    if (!canvasRef.current) return
    onPredict(canvasRef.current)
  }, [isDisabled, isPredicting, isSubmitDisabled, onPredict])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return
      if (event.code !== 'Enter' && event.code !== 'Space') return
      if (!isKeyboardSubmitTarget(event.target)) return

      event.preventDefault()
      handlePredict()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handlePredict])

  useImperativeHandle(ref, () => ({
    clear: handleClear,
    predict: handlePredict,
  }))

  return (
    <section
      className={`mnist-story-test-pad${isDisabled ? ' is-guide-preview' : ''}`}
      aria-label="손글씨 숫자 테스트"
      aria-disabled={isDisabled || undefined}
    >
      <div className={`mnist-story-test-canvas-shell${isPredicting ? ' is-scanning' : ''}`}>
        <canvas
          ref={canvasRef}
          className="mnist-story-test-canvas"
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          onMouseDown={(event) => startStroke(event.clientX, event.clientY)}
          onMouseMove={(event) => continueStroke(event.clientX, event.clientY)}
          onMouseUp={endStroke}
          onMouseLeave={endStroke}
          onTouchStart={(event) => {
            if (isDisabled) return
            const touch = event.touches[0]
            if (touch) startStroke(touch.clientX, touch.clientY)
          }}
          onTouchMove={(event) => {
            if (isDisabled) return
            const touch = event.touches[0]
            if (touch) continueStroke(touch.clientX, touch.clientY)
          }}
          onTouchEnd={endStroke}
        />
      </div>
    </section>
  )
})

export default MnistStoryTestPad
