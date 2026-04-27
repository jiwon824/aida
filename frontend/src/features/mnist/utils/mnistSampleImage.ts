import type { MnistSample } from '@/features/mnist/types'

const MNIST_SIZE = 28
const UPLOAD_IMAGE_SIZE = 280

function drawSampleToCanvas(sample: MnistSample, size = MNIST_SIZE) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size

  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Canvas context is not available.')
  }

  const imageData = context.createImageData(MNIST_SIZE, MNIST_SIZE)
  for (let i = 0; i < MNIST_SIZE * MNIST_SIZE; i += 1) {
    const value = Math.max(0, Math.min(255, Math.round((1 - sample.imageData[i]) * 255)))
    imageData.data[i * 4] = value
    imageData.data[i * 4 + 1] = value
    imageData.data[i * 4 + 2] = value
    imageData.data[i * 4 + 3] = 255
  }

  const sourceCanvas = document.createElement('canvas')
  sourceCanvas.width = MNIST_SIZE
  sourceCanvas.height = MNIST_SIZE
  const sourceContext = sourceCanvas.getContext('2d')
  if (!sourceContext) {
    throw new Error('Canvas context is not available.')
  }

  sourceContext.putImageData(imageData, 0, 0)
  context.imageSmoothingEnabled = false
  context.drawImage(sourceCanvas, 0, 0, size, size)
  return canvas
}

export function mnistSampleToPngBlob(sample: MnistSample): Promise<Blob> {
  const canvas = drawSampleToCanvas(sample, UPLOAD_IMAGE_SIZE)

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Failed to create MNIST sample image.'))
        return
      }
      resolve(blob)
    }, 'image/png')
  })
}

export function imageUrlToMnistImageData(imageUrl: string): Promise<Float32Array> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.crossOrigin = 'anonymous'

    image.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = MNIST_SIZE
      canvas.height = MNIST_SIZE

      const context = canvas.getContext('2d')
      if (!context) {
        reject(new Error('Canvas context is not available.'))
        return
      }

      context.fillStyle = '#ffffff'
      context.fillRect(0, 0, MNIST_SIZE, MNIST_SIZE)
      context.drawImage(image, 0, 0, MNIST_SIZE, MNIST_SIZE)

      const { data } = context.getImageData(0, 0, MNIST_SIZE, MNIST_SIZE)
      const imageData = new Float32Array(MNIST_SIZE * MNIST_SIZE)

      for (let i = 0; i < MNIST_SIZE * MNIST_SIZE; i += 1) {
        imageData[i] = 1 - (data[i * 4] ?? 0) / 255
      }

      resolve(imageData)
    }

    image.onerror = () => reject(new Error('Failed to load MNIST sample image.'))
    image.src = imageUrl
  })
}
