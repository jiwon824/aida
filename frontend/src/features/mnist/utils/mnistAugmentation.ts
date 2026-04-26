import type { MnistSample } from '@/features/mnist/types'

type AugmentType = 'rotate-cw' | 'rotate-ccw' | 'shift-right' | 'shift-down' | 'scale-up' | 'scale-down'

const AUG_TYPES: AugmentType[] = [
  'rotate-cw',
  'rotate-ccw',
  'shift-right',
  'shift-down',
  'scale-up',
  'scale-down',
]

function floatArrayToCanvas(data: Float32Array): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = 28
  canvas.height = 28
  const ctx = canvas.getContext('2d')!
  const imgData = ctx.createImageData(28, 28)
  for (let i = 0; i < 784; i++) {
    const gray = Math.round((1 - data[i]) * 255)
    imgData.data[i * 4] = gray
    imgData.data[i * 4 + 1] = gray
    imgData.data[i * 4 + 2] = gray
    imgData.data[i * 4 + 3] = 255
  }
  ctx.putImageData(imgData, 0, 0)
  return canvas
}

function canvasToFloatArray(canvas: HTMLCanvasElement): Float32Array {
  const ctx = canvas.getContext('2d')!
  const imgData = ctx.getImageData(0, 0, 28, 28)
  const result = new Float32Array(784)
  for (let i = 0; i < 784; i++) {
    result[i] = 1 - imgData.data[i * 4] / 255
  }
  return result
}

function applyAugmentation(src: HTMLCanvasElement, type: AugmentType): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = 28
  canvas.height = 28
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, 28, 28)
  ctx.save()
  ctx.translate(14, 14)

  switch (type) {
    case 'rotate-cw':   ctx.rotate(15 * Math.PI / 180); break
    case 'rotate-ccw':  ctx.rotate(-15 * Math.PI / 180); break
    case 'shift-right': ctx.translate(2, 0); break
    case 'shift-down':  ctx.translate(0, 2); break
    case 'scale-up':    ctx.scale(1.15, 1.15); break
    case 'scale-down':  ctx.scale(0.85, 0.85); break
  }

  ctx.drawImage(src, -14, -14)
  ctx.restore()
  return canvas
}

/** 원본 1장당 6종 변환 추가 → 총 7배 */
export function augmentSamples(samples: MnistSample[]): MnistSample[] {
  const result: MnistSample[] = [...samples]

  for (const sample of samples) {
    const srcCanvas = floatArrayToCanvas(sample.imageData)
    for (const augType of AUG_TYPES) {
      const augCanvas = applyAugmentation(srcCanvas, augType)
      result.push({
        imageData: canvasToFloatArray(augCanvas),
        label: sample.label,
        collectedAt: sample.collectedAt,
      })
    }
  }

  return result
}
