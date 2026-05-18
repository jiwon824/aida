/* eslint-disable react-refresh/only-export-components */
import { useCallback, useEffect, useRef, useState } from 'react'
import { useSFX } from '@/features/story/shared/hooks/useSFX'
import './MnistHandwritingPad.css'

export type MnistHandwritingPadProps = {
  targetDigit: number
  submitLabel: string
  onSubmit: (canvas: HTMLCanvasElement) => void | Promise<void>
  clearLabel?: string
}

const CANVAS_SIZE = 320
const STROKE_WIDTH = 22
const TARGET_LABEL = '숫자 이름표'
const PAD_LABEL = '손글씨 입력 패드'
const CANVAS_LABEL = '손글씨 숫자 쓰기'
const DEFAULT_CLEAR_LABEL = '다시 쓰기'

function isKeyboardSubmitTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return true

  return !target.closest('input, textarea, select, button, [contenteditable="true"]')
}

export function prepareMnistHandwritingCanvas(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d')
  if (!context) return

  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)
  context.lineWidth = STROKE_WIDTH
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.strokeStyle = '#111111'
}

export default function MnistHandwritingPad({
  targetDigit,
  submitLabel,
  onSubmit,
  clearLabel = DEFAULT_CLEAR_LABEL,
}: MnistHandwritingPadProps) {
  const [hasDrawing, setHasDrawing] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { playSFX, stopSFX } = useSFX()
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const isDrawingRef = useRef(false)

  const prepareCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    prepareMnistHandwritingCanvas(canvas)
  }, [])

  const setCanvasNode = useCallback((canvas: HTMLCanvasElement | null) => {
    canvasRef.current = canvas
    if (!canvas) return

    prepareMnistHandwritingCanvas(canvas)
  }, [])

  useEffect(() => {
    prepareCanvas()
  }, [prepareCanvas])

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
    playSFX('pencil_write', false, 0.6, { playbackRate: 0.82, stopAfterMs: 520 })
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

  const clearCanvas = () => {
    endStroke()
    prepareCanvas()
    setHasDrawing(false)
  }

  const submitDrawing = useCallback(async () => {
    const canvas = canvasRef.current
    if (!canvas || !hasDrawing || isSubmitting) return

    setIsSubmitting(true)
    try {
      await onSubmit(canvas)
    } finally {
      setIsSubmitting(false)
    }
  }, [hasDrawing, isSubmitting, onSubmit])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return
      if (event.code !== 'Enter' && event.code !== 'Space') return
      if (!isKeyboardSubmitTarget(event.target)) return

      event.preventDefault()
      void submitDrawing()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [submitDrawing])

  return (
    <section className="mnist-handwriting-pad" aria-label={PAD_LABEL}>
      <div className="mnist-handwriting-target">
        <span>{TARGET_LABEL}</span>
        <strong>{targetDigit}</strong>
      </div>

      <div className="mnist-handwriting-canvas-wrap">
        <canvas
          ref={setCanvasNode}
          className="mnist-handwriting-canvas"
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          aria-label={CANVAS_LABEL}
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
        <span className="mnist-handwriting-guide-digit" aria-hidden="true">
          {targetDigit}
        </span>
      </div>

      <div className="mnist-handwriting-actions">
        <button type="button" className="mnist-handwriting-clear" onClick={clearCanvas}>
          {clearLabel}
        </button>
        <button
          type="button"
          className="mnist-handwriting-submit"
          disabled={!hasDrawing || isSubmitting}
          onClick={submitDrawing}
        >
          {submitLabel}
        </button>
      </div>
    </section>
  )
}
