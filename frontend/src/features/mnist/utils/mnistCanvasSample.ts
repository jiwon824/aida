const MNIST_SIZE = 28

type MnistImageDataLike = Pick<ImageData, 'data'>

export function imageDataToMnistGrayscale(imageData: MnistImageDataLike) {
  const grayscale = new Float32Array(MNIST_SIZE * MNIST_SIZE)

  for (let i = 0; i < MNIST_SIZE * MNIST_SIZE; i += 1) {
    grayscale[i] = 1 - (imageData.data[i * 4] ?? 0) / 255
  }

  return grayscale
}

export function canvasToMnistImageData(canvas: HTMLCanvasElement) {
  const offscreen = document.createElement('canvas')
  offscreen.width = MNIST_SIZE
  offscreen.height = MNIST_SIZE

  const offscreenContext = offscreen.getContext('2d')
  if (!offscreenContext) return null

  offscreenContext.drawImage(canvas, 0, 0, MNIST_SIZE, MNIST_SIZE)
  return imageDataToMnistGrayscale(offscreenContext.getImageData(0, 0, MNIST_SIZE, MNIST_SIZE))
}
