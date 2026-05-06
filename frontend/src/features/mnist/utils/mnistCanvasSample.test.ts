import { describe, expect, it } from 'vitest'

import { imageDataToMnistGrayscale } from './mnistCanvasSample'

describe('mnistCanvasSample', () => {
  it('converts white and black pixels into MNIST grayscale values', () => {
    const data = new Uint8ClampedArray(28 * 28 * 4)
    data.fill(255)
    data[0] = 0
    data[1] = 0
    data[2] = 0

    const grayscale = imageDataToMnistGrayscale({ data })

    expect(grayscale[0]).toBe(1)
    expect(grayscale[1]).toBe(0)
    expect(grayscale).toHaveLength(28 * 28)
  })
})
