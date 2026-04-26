import { useEffect, useRef } from 'react'

import { MNIST_DIGIT_COUNT } from '@/features/mnist/constants'
import type { MnistSample } from '@/features/mnist/types'

const THUMBNAIL_SIZE = 56
const MNIST_SIZE = 28

type MnistSampleGalleryProps = {
  samples: MnistSample[]
  onEdit: (sample: MnistSample) => void
  onDelete: (sample: MnistSample) => void
}

type SampleThumbnailProps = {
  sample: MnistSample
}

function SampleThumbnail({ sample }: SampleThumbnailProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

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
    context.imageSmoothingEnabled = false
    context.clearRect(0, 0, THUMBNAIL_SIZE, THUMBNAIL_SIZE)
    context.drawImage(offscreen, 0, 0, THUMBNAIL_SIZE, THUMBNAIL_SIZE)
  }, [sample])

  return <canvas ref={canvasRef} width={THUMBNAIL_SIZE} height={THUMBNAIL_SIZE} />
}

export default function MnistSampleGallery({ samples, onEdit, onDelete }: MnistSampleGalleryProps) {
  const groupedSamples = Array.from({ length: MNIST_DIGIT_COUNT }, (_, digit) => ({
    digit,
    samples: samples.filter((sample) => sample.label === digit),
  }))

  return (
    <section className="mnist-panel mnist-sample-gallery">
      <div className="mnist-panel-head">
        <div>
          <h2>내가 쓴 손글씨</h2>
        </div>
        <span className="mnist-badge">총 {samples.length}장</span>
      </div>

      <div className="mnist-sample-groups">
        {groupedSamples.map(({ digit, samples: digitSamples }) => (
          <div className="mnist-sample-group" key={digit}>
            <div className="mnist-sample-group-head">
              <strong>{digit}</strong>
              <span>{digitSamples.length}장</span>
            </div>

            <div className="mnist-sample-list">
              {digitSamples.length === 0 ? (
                <span className="mnist-sample-empty">아직 없음</span>
              ) : (
                digitSamples.map((sample) => (
                  <div className="mnist-sample-item" key={sample.id ?? `${sample.label}-${sample.collectedAt}`}>
                    <button type="button" className="mnist-sample-thumb" onClick={() => onEdit(sample)}>
                      <SampleThumbnail sample={sample} />
                    </button>
                    <button type="button" className="mnist-sample-delete" onClick={() => onDelete(sample)}>
                      삭제
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
