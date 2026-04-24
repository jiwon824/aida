/**
 * MNIST Dense Head 재학습 유틸
 *
 * AI팀 mnistEngine.ts 참고.
 * Conv 레이어는 동결하고 Dense Head만 사용자 데이터로 재학습한다.
 */

import * as tf from '@tensorflow/tfjs'

import { MNIST_TRAIN_EPOCHS } from '@/features/mnist/constants'
import type { MnistSample, MnistTrainSummary } from '@/features/mnist/types'

import { loadMnistModel } from './mnistModel'

type TrainProgressCallback = (epoch: number, loss: number, accuracy: number) => void

/** digit별 20%를 val로 분리 (층화 추출) */
function stratifiedSplit(samples: MnistSample[]): {
  trainSamples: MnistSample[]
  valSamples: MnistSample[]
} {
  const trainSamples: MnistSample[] = []
  const valSamples: MnistSample[] = []

  for (let digit = 0; digit < 10; digit++) {
    const digitSamples = samples.filter((s) => s.label === digit)
    const splitIdx = Math.max(1, Math.floor(digitSamples.length * 0.8))
    trainSamples.push(...digitSamples.slice(0, splitIdx))
    valSamples.push(...digitSamples.slice(splitIdx))
  }

  return { trainSamples, valSamples }
}

function samplesToTensors(samples: MnistSample[]): { xs: tf.Tensor4D; ys: tf.Tensor2D } {
  const xsData = new Float32Array(samples.length * 28 * 28)
  const labels: number[] = []

  for (let i = 0; i < samples.length; i++) {
    const sample = samples[i]
    xsData.set(sample.imageData, i * 28 * 28)
    labels.push(sample.label)
  }

  return {
    xs: tf.tensor4d(xsData, [samples.length, 28, 28, 1]),
    ys: tf.oneHot(labels, 10).toFloat() as tf.Tensor2D,
  }
}

/**
 * 모델의 Conv/MaxPooling 레이어를 동결하고 Dense만 학습 가능하게 설정한 뒤,
 * 수집된 샘플로 Dense Head를 재학습한다.
 */
export async function trainDenseHead(
  samples: MnistSample[],
  onProgress?: TrainProgressCallback,
): Promise<MnistTrainSummary> {
  if (samples.length === 0) {
    throw new Error('학습 샘플이 없습니다')
  }

  const model = await loadMnistModel()

  // Conv/MaxPooling 동결, Dense만 학습
  for (const layer of model.layers) {
    if (layer.name.startsWith('conv') || layer.name.startsWith('max_pooling')) {
      layer.trainable = false
    } else {
      layer.trainable = true
    }
  }

  model.compile({
    optimizer: tf.train.adam(0.001),
    loss: 'categoricalCrossentropy',
    metrics: ['accuracy'],
  })

  const { trainSamples, valSamples } = stratifiedSplit(samples)

  const { xs, ys } = samplesToTensors(trainSamples)

  let finalLoss = 0
  let finalAccuracy = 0

  try {
    await model.fit(xs, ys, {
      epochs: MNIST_TRAIN_EPOCHS,
      batchSize: 16,
      callbacks: {
        onEpochEnd: async (epoch, logs) => {
          const loss = logs?.loss ?? 0
          const accuracy = logs?.acc ?? 0
          finalLoss = loss
          finalAccuracy = accuracy
          onProgress?.(epoch + 1, loss, accuracy)

          // 학습이 너무 빨리 끝나 시각적 체감이 되지 않는 문제 해결을 위한 임의 지연
          await new Promise((resolve) => setTimeout(resolve, 300))
        },
      },
    })
  } finally {
    xs.dispose()
    ys.dispose()
  }

  // 학습에 사용하지 않은 샘플로 실제 인식률 측정
  let valAccuracy = 0
  if (valSamples.length > 0) {
    const { xs: valXs, ys: valYs } = samplesToTensors(valSamples)
    try {
      const evalResult = model.evaluate(valXs, valYs) as tf.Tensor[]
      valAccuracy = (await evalResult[1].data())[0] ?? 0
      evalResult.forEach((t) => t.dispose())
    } finally {
      valXs.dispose()
      valYs.dispose()
    }
  }

  return {
    sampleCount: trainSamples.length,
    epochs: MNIST_TRAIN_EPOCHS,
    finalLoss,
    finalAccuracy,
    valAccuracy,
    trainedAt: Date.now(),
  }
}
