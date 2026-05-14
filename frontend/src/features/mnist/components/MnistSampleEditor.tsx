import { useEffect, useRef, useState } from 'react'

import type { MnistSample } from '@/features/mnist/types'
import { useSFX } from '@/features/story/shared/hooks/useSFX'

const CANVAS_SIZE = 280
const MNIST_SIZE = 28
const STROKE_WIDTH = 18

type MnistSampleEditorProps = {
  sample: MnistSample
  onCancel: () => void
  onSave: (patch: Pick<MnistSample, 'imageData' | 'label'>) => void
}

function drawSampleToCanvas(canvas: HTMLCanvasElement, sample: MnistSample) {
  const context = canvas.getContext('2d')
  if (!context) return

  const imageData = context.createImageData(MNIST_SIZE, MNIST_SIZE)
  for (let i = 0; i < MNIST_SIZE * MNIST_SIZE; i += 1) {
    const value = Math.max(0, Math.min(255, Math.round((1 - sample.imageData[i]) * 255)))
    imageData.data[i * 4] = value
    imageData.data[i * 4 + 1] = value
    imageData.data[i * 4 + 2] = value
    imageData.data[i * 4 + 3] = 255
  }

  const offscreen = document.createElement('canvas')
  offscreen.width = MNIST_SIZE
  offscreen.height = MNIST_SIZE
  const offscreenContext = offscreen.getContext('2d')
  if (!offscreenContext) return

  offscreenContext.putImageData(imageData, 0, 0)
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)
  context.imageSmoothingEnabled = false
  context.drawImage(offscreen, 0, 0, CANVAS_SIZE, CANVAS_SIZE)
}

function readCanvasAsSample(canvas: HTMLCanvasElement) {
  const offscreen = document.createElement('canvas')
  offscreen.width = MNIST_SIZE
  offscreen.height = MNIST_SIZE
  const offscreenContext = offscreen.getContext('2d')
  if (!offscreenContext) return null

  offscreenContext.drawImage(canvas, 0, 0, MNIST_SIZE, MNIST_SIZE)
  const imageData = offscreenContext.getImageData(0, 0, MNIST_SIZE, MNIST_SIZE)
  const grayscale = new Float32Array(MNIST_SIZE * MNIST_SIZE)

  for (let i = 0; i < MNIST_SIZE * MNIST_SIZE; i += 1) {
    grayscale[i] = 1 - (imageData.data[i * 4] ?? 0) / 255
  }

  return grayscale
}

export default function MnistSampleEditor({ sample, onCancel, onSave }: MnistSampleEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isDrawingRef = useRef(false)
  const [label, setLabel] = useState(sample.label)
  const { playSFX } = useSFX()

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    context.lineWidth = STROKE_WIDTH
    context.lineCap = 'round'
    context.lineJoin = 'round'
    context.strokeStyle = '#111111'
    drawSampleToCanvas(canvas, sample)
    setLabel(sample.label)
  }, [sample])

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
    playSFX('pencil_write', false, 0.6, { playbackRate: 0.82, stopAfterMs: 520 })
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

  const clearCanvas = () => {
    const context = getContext()
    if (!context) return
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)
    context.beginPath()
    endStroke()
  }

  const save = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const imageData = readCanvasAsSample(canvas)
    if (!imageData) return

    onSave({ imageData, label })
  }

  return (
    <div className="mnist-dialog-backdrop" role="presentation">
      <div className="mnist-dialog mnist-sample-editor" role="dialog" aria-modal="true">
        <h2>손글씨 수정</h2>

        <div className="mnist-editor-numpad">
          {Array.from({ length: 10 }, (_, digit) => (
            <button
              key={digit}
              type="button"
              className={`mnist-feedback-digit${label === digit ? ' selected' : ''}`}
              onClick={() => setLabel(digit)}
            >
              {digit}
            </button>
          ))}
        </div>

        <canvas
          ref={canvasRef}
          className="mnist-draw-canvas mnist-editor-canvas"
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

        <div className="mnist-dialog-actions">
          <button type="button" className="btn-confirm blue mnist-next-button" onClick={clearCanvas}>
            지우기
          </button>
          <button type="button" className="btn-confirm blue mnist-next-button" onClick={onCancel}>
            취소
          </button>
          <button type="button" className="btn-confirm mnist-next-button" onClick={save}>
            저장
          </button>
        </div>
      </div>
    </div>
  )
}
