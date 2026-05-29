export const MNIST_MIN_VIEWPORT_WIDTH = 1280
export const MNIST_MIN_VIEWPORT_HEIGHT = 800
export const MNIST_MIN_VIEWPORT_RATIO = MNIST_MIN_VIEWPORT_WIDTH / MNIST_MIN_VIEWPORT_HEIGHT

type MnistViewportSize = {
  width: number
  height: number
}

export function isMnistViewportBlocked({ width, height }: MnistViewportSize) {
  return width / height < MNIST_MIN_VIEWPORT_RATIO
}
