/**
 * 증강 화면 시각용 변형 — 같은 손글씨 1장에 회전/스케일/이동을 실제로 입혀
 * 6장의 변형 카드를 만든다. 학습용 mnistAugmentation.ts와 별개로, 캔버스
 * 트랜스폼만 써서 화면에 띄울 만큼 가볍게 처리한다.
 */
import type { MnistSample } from '@/features/mnist/types'

const SIZE = 28

type AugmentVariantSpec = {
  id: string
  rotateDeg?: number
  scale?: number
  translateX?: number
  translateY?: number
}

const PREVIEW_VARIANTS: AugmentVariantSpec[] = [
  { id: 'rotate-ccw', rotateDeg: -18 },
  { id: 'rotate-cw', rotateDeg: 16 },
  { id: 'shrink', scale: 0.7 },
  { id: 'enlarge', scale: 1.25 },
  { id: 'shift-up-left', translateX: -3, translateY: -3, rotateDeg: -6 },
  { id: 'shift-down-right', translateX: 3, translateY: 3, rotateDeg: 8 },
]

function applyVariant(imageData: Float32Array, variant: AugmentVariantSpec): Float32Array {
  if (typeof document === 'undefined') return imageData

  const src = document.createElement('canvas')
  src.width = SIZE
  src.height = SIZE
  const srcCtx = src.getContext('2d')
  if (!srcCtx) return imageData

  const srcImage = srcCtx.createImageData(SIZE, SIZE)
  for (let i = 0; i < SIZE * SIZE; i += 1) {
    const value = Math.max(0, Math.min(255, Math.round(imageData[i] * 255)))
    srcImage.data[i * 4] = value
    srcImage.data[i * 4 + 1] = value
    srcImage.data[i * 4 + 2] = value
    srcImage.data[i * 4 + 3] = 255
  }
  srcCtx.putImageData(srcImage, 0, 0)

  const dest = document.createElement('canvas')
  dest.width = SIZE
  dest.height = SIZE
  const destCtx = dest.getContext('2d')
  if (!destCtx) return imageData

  destCtx.fillStyle = '#000'
  destCtx.fillRect(0, 0, SIZE, SIZE)
  destCtx.imageSmoothingEnabled = true

  destCtx.translate(SIZE / 2 + (variant.translateX ?? 0), SIZE / 2 + (variant.translateY ?? 0))
  if (variant.rotateDeg) destCtx.rotate((variant.rotateDeg * Math.PI) / 180)
  if (variant.scale) destCtx.scale(variant.scale, variant.scale)
  destCtx.translate(-SIZE / 2, -SIZE / 2)
  destCtx.drawImage(src, 0, 0)

  const out = destCtx.getImageData(0, 0, SIZE, SIZE)
  const result = new Float32Array(SIZE * SIZE)
  for (let i = 0; i < SIZE * SIZE; i += 1) {
    result[i] = out.data[i * 4] / 255
  }
  return result
}

/** 같은 손글씨 한 장으로부터 시각용 변형 6장 생성 */
export function createAugmentPreviewSamples(base: MnistSample): MnistSample[] {
  return PREVIEW_VARIANTS.map((variant) => ({
    ...base,
    id: `${base.id ?? base.collectedAt}-augment-${variant.id}`,
    imageData: applyVariant(base.imageData, variant),
  }))
}

/** 폰트로 그린 숫자를 28×28 imageData(0~1, 1=글씨)로 만든다 */
export function createDigitFontSample(
  digit: number,
  fontFamily: string,
  options: { id?: string; label?: number } = {},
): MnistSample {
  const fallback: MnistSample = {
    id: options.id ?? `font-digit-${digit}`,
    imageData: new Float32Array(SIZE * SIZE),
    label: options.label ?? digit,
    collectedAt: 0,
  }
  if (typeof document === 'undefined') return fallback

  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const ctx = canvas.getContext('2d')
  if (!ctx) return fallback

  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, SIZE, SIZE)
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `700 24px "${fontFamily}", "DungGeunMo", sans-serif`
  ctx.fillText(String(digit), SIZE / 2, SIZE / 2 + 1)

  const out = ctx.getImageData(0, 0, SIZE, SIZE)
  const imageData = new Float32Array(SIZE * SIZE)
  for (let i = 0; i < SIZE * SIZE; i += 1) {
    imageData[i] = out.data[i * 4] / 255
  }

  return { ...fallback, imageData }
}
