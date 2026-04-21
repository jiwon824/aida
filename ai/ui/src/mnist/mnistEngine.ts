/*
 * mnistEngine.ts
 * 브라우저에서 MNIST 모델 로드, 예측, Dense Head 재학습을 담당한다.
 * Conv 레이어는 동결하고 Dense Head만 사용자 데이터로 재학습한다.
 * Dense 가중치만 추출해 Spring 서버에 저장/복원할 수 있다.
 *
 * loadModel(url)              - TF.js 모델 로드 + Conv 동결
 * predict(canvas)             - 캔버스 → 숫자(0~9) 예측
 * collectSample(canvas, label)- 재학습용 샘플 수집
 * getSampleCount()            - 수집된 샘플 수
 * clearSamples()              - 수집 샘플 초기화
 * trainDenseHead(cb)          - Dense Head 재학습
 * getDenseWeights()           - Dense 가중치 추출 (서버 저장용)
 * setDenseWeights(w)          - Dense 가중치 복원 (서버 로드용)
 */

import * as tf from '@tensorflow/tfjs'

let model: tf.LayersModel | null = null
const samples: { xs: tf.Tensor4D; label: number }[] = []

// 캔버스 → (1, 28, 28, 1) float32 텐서
function canvasToTensor(canvas: HTMLCanvasElement): tf.Tensor4D {
  return tf.tidy(() =>
    tf.browser
      .fromPixels(canvas, 1)
      .resizeBilinear([28, 28])
      .toFloat()
      .div(255.0)
      .mul(-1).add(1)   // 색 반전: 흰배경/검은글씨 → 검은배경/흰글씨 (MNIST 형식)
      .expandDims(0) as tf.Tensor4D
  )
}

// TF.js 모델 로드, Conv/MaxPooling 레이어 동결
export async function loadModel(modelUrl: string): Promise<void> {
  model = await tf.loadLayersModel(modelUrl)

  model.layers.forEach(layer => {
    if (layer.name.startsWith('conv') || layer.name.startsWith('max_pooling')) {
      layer.trainable = false
    }
  })

  model.compile({
    optimizer: tf.train.adam(0.001),
    loss: 'categoricalCrossentropy',
    metrics: ['accuracy'],
  })
}

// 캔버스 이미지를 모델에 넣어 숫자(0~9) 반환
export async function predict(canvas: HTMLCanvasElement): Promise<number> {
  if (!model) throw new Error('모델이 로드되지 않았습니다')

  const tensor = canvasToTensor(canvas)
  const output = model.predict(tensor) as tf.Tensor
  const result = await output.argMax(-1).data()

  tensor.dispose()
  output.dispose()

  return result[0]
}

// 사용자가 그린 캔버스와 정답 레이블을 재학습용으로 저장
export function collectSample(canvas: HTMLCanvasElement, label: number): void {
  const tensor = canvasToTensor(canvas)
  samples.push({ xs: tensor, label })
}

export function getSampleCount(): number {
  return samples.length
}

// 수집된 샘플 전체 삭제 (메모리 해제 포함)
export function clearSamples(): void {
  samples.forEach(s => s.xs.dispose())
  samples.length = 0
}

// Dense Head만 재학습 (Conv는 동결 상태)
export async function trainDenseHead(
  onProgress: (epoch: number, loss: number, acc: number) => void
): Promise<void> {
  if (!model) throw new Error('모델이 로드되지 않았습니다')
  if (samples.length === 0) throw new Error('학습 샘플이 없습니다')

  const xs = tf.concat(samples.map(s => s.xs), 0)
  const ys = tf.oneHot(samples.map(s => s.label), 10).toFloat()

  await model.fit(xs, ys, {
    epochs: 10,
    batchSize: 16,
    callbacks: {
      onEpochEnd: async (epoch, logs) => {
        onProgress(epoch + 1, logs?.loss ?? 0, logs?.acc ?? 0)
      },
    },
  })

  xs.dispose()
  ys.dispose()
}

// Dense 레이어 가중치만 추출 → Spring 서버 DB 저장용
export function getDenseWeights(): Record<string, number[]> {
  if (!model) throw new Error('모델이 로드되지 않았습니다')

  const weights: Record<string, number[]> = {}
  model.layers.forEach(layer => {
    if (layer.name.startsWith('dense')) {
      layer.getWeights().forEach((w, i) => {
        weights[`${layer.name}_${i}`] = Array.from(w.dataSync())
      })
    }
  })
  return weights
}

// Spring 서버에서 받아온 Dense 가중치를 모델에 적용
export async function setDenseWeights(weights: Record<string, number[]>): Promise<void> {
  if (!model) throw new Error('모델이 로드되지 않았습니다')

  for (const layer of model.layers) {
    if (!layer.name.startsWith('dense')) continue
    const existing = layer.getWeights()
    const tensors = existing.map((w, i) => {
      const key = `${layer.name}_${i}`
      return weights[key] ? tf.tensor(weights[key], w.shape) : w
    })
    layer.setWeights(tensors)
  }
}
