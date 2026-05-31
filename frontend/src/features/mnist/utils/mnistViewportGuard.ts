export const MNIST_MIN_VIEWPORT_WIDTH = 1200
export const MNIST_MIN_VIEWPORT_HEIGHT = 700

type MnistViewportSize = {
  width: number
  height: number
}

export function isMnistViewportBlocked({ width, height }: MnistViewportSize) {
  return width < MNIST_MIN_VIEWPORT_WIDTH || height < MNIST_MIN_VIEWPORT_HEIGHT
}
