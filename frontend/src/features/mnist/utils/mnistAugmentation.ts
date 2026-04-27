import type { MnistSample } from '@/features/mnist/types'

const MNIST_SIZE = 28
const PIXEL_COUNT = MNIST_SIZE * MNIST_SIZE
const SHIFT_DISTANCE = 3
const ROTATE_ANGLE = 15 * Math.PI / 180

type ShiftType =
  | 'left'
  | 'right'
  | 'up'
  | 'down'
  | 'up-left'
  | 'up-right'
  | 'down-left'
  | 'down-right'

const SHIFT_TYPES: ShiftType[] = [
  'left',
  'right',
  'up',
  'down',
  'up-left',
  'up-right',
  'down-left',
  'down-right',
]

function cloneSample(sample: MnistSample, imageData: Float32Array): MnistSample {
  return {
    imageData,
    label: sample.label,
    collectedAt: sample.collectedAt,
  }
}

function floatArrayToCanvas(data: Float32Array): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = MNIST_SIZE
  canvas.height = MNIST_SIZE

  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  const imageData = ctx.createImageData(MNIST_SIZE, MNIST_SIZE)
  for (let index = 0; index < PIXEL_COUNT; index += 1) {
    const gray = Math.round((1 - data[index]) * 255)
    imageData.data[index * 4] = gray
    imageData.data[index * 4 + 1] = gray
    imageData.data[index * 4 + 2] = gray
    imageData.data[index * 4 + 3] = 255
  }
  ctx.putImageData(imageData, 0, 0)
  return canvas
}

function canvasToFloatArray(canvas: HTMLCanvasElement): Float32Array {
  const ctx = canvas.getContext('2d')
  if (!ctx) return new Float32Array(PIXEL_COUNT)

  const imageData = ctx.getImageData(0, 0, MNIST_SIZE, MNIST_SIZE)
  const result = new Float32Array(PIXEL_COUNT)

  for (let index = 0; index < PIXEL_COUNT; index += 1) {
    result[index] = 1 - imageData.data[index * 4] / 255
  }

  return result
}

function shiftArray(data: Float32Array, dx: number, dy: number): Float32Array {
  const result = new Float32Array(PIXEL_COUNT)

  for (let y = 0; y < MNIST_SIZE; y += 1) {
    for (let x = 0; x < MNIST_SIZE; x += 1) {
      const sourceX = x - dx
      const sourceY = y - dy
      if (sourceX < 0 || sourceX >= MNIST_SIZE || sourceY < 0 || sourceY >= MNIST_SIZE) {
        continue
      }
      result[y * MNIST_SIZE + x] = data[sourceY * MNIST_SIZE + sourceX]
    }
  }

  return result
}

function shiftVariant(data: Float32Array, type: ShiftType): Float32Array {
  const delta = SHIFT_DISTANCE

  switch (type) {
    case 'left': return shiftArray(data, -delta, 0)
    case 'right': return shiftArray(data, delta, 0)
    case 'up': return shiftArray(data, 0, -delta)
    case 'down': return shiftArray(data, 0, delta)
    case 'up-left': return shiftArray(data, -delta, -delta)
    case 'up-right': return shiftArray(data, delta, -delta)
    case 'down-left': return shiftArray(data, -delta, delta)
    case 'down-right': return shiftArray(data, delta, delta)
  }
}

function addNoise(data: Float32Array): Float32Array {
  const result = new Float32Array(PIXEL_COUNT)

  for (let index = 0; index < PIXEL_COUNT; index += 1) {
    const noise = (Math.random() * 2 - 1) * 0.05
    result[index] = Math.min(1, Math.max(0, data[index] + noise))
  }

  return result
}

function centerArray(data: Float32Array): Float32Array {
  let total = 0
  let weightedX = 0
  let weightedY = 0

  for (let y = 0; y < MNIST_SIZE; y += 1) {
    for (let x = 0; x < MNIST_SIZE; x += 1) {
      const value = data[y * MNIST_SIZE + x]
      total += value
      weightedX += value * x
      weightedY += value * y
    }
  }

  if (total === 0) return new Float32Array(data)

  const dx = Math.round(14 - weightedX / total)
  const dy = Math.round(14 - weightedY / total)
  return shiftArray(data, dx, dy)
}

function canvasTransform(
  srcCanvas: HTMLCanvasElement,
  draw: (ctx: CanvasRenderingContext2D) => void,
): Float32Array {
  const canvas = document.createElement('canvas')
  canvas.width = MNIST_SIZE
  canvas.height = MNIST_SIZE

  const ctx = canvas.getContext('2d')
  if (!ctx) return new Float32Array(PIXEL_COUNT)

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, MNIST_SIZE, MNIST_SIZE)
  draw(ctx)

  return canvasToFloatArray(canvas)
}

function rotateArray(srcCanvas: HTMLCanvasElement, angle: number): Float32Array {
  return canvasTransform(srcCanvas, (ctx) => {
    ctx.translate(14, 14)
    ctx.rotate(angle)
    ctx.drawImage(srcCanvas, -14, -14)
  })
}

function resizeArray(srcCanvas: HTMLCanvasElement, size: number, offset: number): Float32Array {
  return canvasTransform(srcCanvas, (ctx) => {
    ctx.drawImage(srcCanvas, offset, offset, size, size)
  })
}

function thickenArray(data: Float32Array): Float32Array {
  const result = new Float32Array(PIXEL_COUNT)

  for (let y = 0; y < MNIST_SIZE; y += 1) {
    for (let x = 0; x < MNIST_SIZE; x += 1) {
      let maxValue = 0
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const nx = x + dx
          const ny = y + dy
          if (nx >= 0 && nx < MNIST_SIZE && ny >= 0 && ny < MNIST_SIZE) {
            maxValue = Math.max(maxValue, data[ny * MNIST_SIZE + nx])
          }
        }
      }
      result[y * MNIST_SIZE + x] = maxValue
    }
  }

  return result
}

function thinArray(data: Float32Array): Float32Array {
  const result = new Float32Array(PIXEL_COUNT)

  for (let y = 0; y < MNIST_SIZE; y += 1) {
    for (let x = 0; x < MNIST_SIZE; x += 1) {
      let minValue = 1
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const nx = x + dx
          const ny = y + dy
          if (nx >= 0 && nx < MNIST_SIZE && ny >= 0 && ny < MNIST_SIZE) {
            minValue = Math.min(minValue, data[ny * MNIST_SIZE + nx])
          }
        }
      }
      result[y * MNIST_SIZE + x] = minValue
    }
  }

  return result
}

// Matches the AI prototype policy: 1 original sample becomes 17 samples.
export function augmentSamples(samples: MnistSample[]): MnistSample[] {
  const result: MnistSample[] = []

  for (const sample of samples) {
    const srcCanvas = floatArrayToCanvas(sample.imageData)
    const variants = [
      sample.imageData,
      ...SHIFT_TYPES.map((type) => shiftVariant(sample.imageData, type)),
      addNoise(sample.imageData),
      centerArray(sample.imageData),
      rotateArray(srcCanvas, ROTATE_ANGLE),
      rotateArray(srcCanvas, -ROTATE_ANGLE),
      resizeArray(srcCanvas, 25, 1),
      resizeArray(srcCanvas, 31, -1),
      thickenArray(sample.imageData),
      thinArray(sample.imageData),
    ]

    variants.forEach((imageData) => {
      result.push(cloneSample(sample, imageData))
    })
  }

  return result
}
