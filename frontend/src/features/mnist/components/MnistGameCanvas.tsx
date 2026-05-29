import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from 'react'

import { useSfxControls } from '@/features/audio/SfxProvider'
import { SFX_PATHS } from '@/features/story/shared/hooks/useSFX'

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
  stopPencilWrite: () => void
}

const MnistGameCanvas = forwardRef<MnistGameCanvasHandle>(function MnistGameCanvas(_props, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isDrawingRef = useRef(false)
  const hasDrawnRef = useRef(false)
  const pencilAudioRef = useRef<HTMLAudioElement | null>(null)
  const pencilStopTimerRef = useRef<number | null>(null)
  const { sfxMuted, sfxVolume } = useSfxControls()
  const sfxMutedRef = useRef(sfxMuted)
  const sfxVolumeRef = useRef(sfxVolume)

  useEffect(() => {
    sfxMutedRef.current = sfxMuted
  }, [sfxMuted])

  useEffect(() => {
    sfxVolumeRef.current = sfxVolume
  }, [sfxVolume])

  const stopPencilWriteSfx = useCallback(() => {
    if (pencilStopTimerRef.current !== null) {
      window.clearTimeout(pencilStopTimerRef.current)
      pencilStopTimerRef.current = null
    }

    if (!pencilAudioRef.current) return
    pencilAudioRef.current.pause()
    pencilAudioRef.current.currentTime = 0
    pencilAudioRef.current = null
  }, [])

  const playPencilWriteSfx = useCallback(() => {
    stopPencilWriteSfx()
    if (sfxMutedRef.current) return

    const audio = new Audio(SFX_PATHS.pencil_write)
    audio.volume = 0.6 * sfxVolumeRef.current
    audio.playbackRate = 0.82
    pencilAudioRef.current = audio
    audio.play().catch(() => {})

    pencilStopTimerRef.current = window.setTimeout(stopPencilWriteSfx, 1000)
  }, [stopPencilWriteSfx])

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

  useEffect(() => stopPencilWriteSfx, [stopPencilWriteSfx])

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
      stopPencilWrite: stopPencilWriteSfx,
    }),
    [stopPencilWriteSfx],
  )

  const getPoint = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current
    if (!canvas) return null
    const rect = canvas.getBoundingClientRect()
    return {
      x: ((clientX - rect.left) / rect.width) * CANVAS_SIZE,
      y: ((clientY - rect.top) / rect.height) * CANVAS_SIZE,
    }
  }, [])

  const startStroke = useCallback((clientX: number, clientY: number) => {
    const context = canvasRef.current?.getContext('2d')
    const point = getPoint(clientX, clientY)
    if (!context || !point) return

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
    playPencilWriteSfx()
  }, [getPoint, playPencilWriteSfx])

  const continueStroke = useCallback((clientX: number, clientY: number) => {
    if (!isDrawingRef.current) return
    const context = canvasRef.current?.getContext('2d')
    const point = getPoint(clientX, clientY)
    if (!context || !point) return

    context.lineTo(point.x, point.y)
    context.stroke()
  }, [getPoint])

  const endStroke = useCallback(() => {
    isDrawingRef.current = false
  }, [])

  // touchstart/touchmove는 preventDefault가 필요해서 passive: false로 직접 등록
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const handleTouchStart = (event: TouchEvent) => {
      event.preventDefault()
      const touch = event.touches[0]
      if (touch) startStroke(touch.clientX, touch.clientY)
    }

    const handleTouchMove = (event: TouchEvent) => {
      event.preventDefault()
      const touch = event.touches[0]
      if (touch) continueStroke(touch.clientX, touch.clientY)
    }

    canvas.addEventListener('touchstart', handleTouchStart, { passive: false })
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false })
    canvas.addEventListener('touchend', endStroke)
    canvas.addEventListener('touchcancel', endStroke)

    return () => {
      canvas.removeEventListener('touchstart', handleTouchStart)
      canvas.removeEventListener('touchmove', handleTouchMove)
      canvas.removeEventListener('touchend', endStroke)
      canvas.removeEventListener('touchcancel', endStroke)
    }
  }, [startStroke, continueStroke, endStroke])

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
    />
  )
})

export default MnistGameCanvas
