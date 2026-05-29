import * as tf from '@tensorflow/tfjs'

import { fetchMnistPersonalWeights } from '@/api/mnist'

let cachedModel: tf.LayersModel | null = null
let loadingPromise: Promise<tf.LayersModel> | null = null
let baseDenseWeights: tf.Tensor[] = []

type PredictionCandidate = {
  digit: string
  score: number
}

export type MnistPredictionResult = {
  activePixelCount: number
  topCandidates: PredictionCandidate[]
}

function canvasToTensor(canvas: HTMLCanvasElement): tf.Tensor4D {
  return tf.tidy(
    () =>
      tf.browser
        .fromPixels(canvas, 1)
        .resizeBilinear([28, 28])
        .toFloat()
        .div(255)
        .mul(-1)
        .add(1)
        .expandDims(0) as tf.Tensor4D,
  )
}

function countActivePixels(canvas: HTMLCanvasElement) {
  const sampleCanvas = document.createElement('canvas')
  sampleCanvas.width = 28
  sampleCanvas.height = 28

  const context = sampleCanvas.getContext('2d')
  if (!context) {
    return 0
  }

  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, 28, 28)
  context.drawImage(canvas, 0, 0, 28, 28)

  const { data } = context.getImageData(0, 0, 28, 28)
  let activeCount = 0

  for (let index = 0; index < data.length; index += 4) {
    const brightness = (data[index] + data[index + 1] + data[index + 2]) / 3
    if (brightness < 245) {
      activeCount += 1
    }
  }

  return activeCount
}

function isDenseLayer(layer: tf.layers.Layer) {
  return layer.name.startsWith('dense')
}

function captureBaseDenseWeights(model: tf.LayersModel) {
  baseDenseWeights.forEach((weight) => weight.dispose())
  baseDenseWeights = model.layers
    .filter(isDenseLayer)
    .flatMap((layer) => layer.getWeights().map((weight) => weight.clone()))
}

async function restorePersonalWeights(model: tf.LayersModel) {
  try {
    const response = await fetchMnistPersonalWeights()
    if (!response.exists || !response.weightsJson) return

    await setMnistDenseWeights(JSON.parse(response.weightsJson) as MnistDenseWeights, model)
  } catch {
    // A missing backend session or local backend server should not block MNIST.
  }
}

export async function loadMnistModel() {
  if (cachedModel) {
    return cachedModel
  }

  if (!loadingPromise) {
    loadingPromise = tf.loadLayersModel('/models/mnist-model/model.json').then(async (model) => {
      captureBaseDenseWeights(model)
      await restorePersonalWeights(model)
      cachedModel = model
      return model
    })
  }

  return loadingPromise
}

// 게임 진입처럼 "서버에 저장된 챌린지 가중치로만" 추론해야 할 때 사용.
// cachedModel 의 현재 dense 가중치(스토리에서 변형됐을 수 있음)를 버리고
// base → 서버 personal weights 순서로 강제 재적용한다.
export async function reloadPersonalWeightsFromServer() {
  const model = await loadMnistModel()
  resetMnistDenseWeights(model)
  await restorePersonalWeights(model)
}

export async function reloadBaseMnistWeights() {
  const model = await loadMnistModel()
  resetMnistDenseWeights(model)
}

export type MnistDenseWeights = Record<string, number[]>

export function resetMnistDenseWeights(model: tf.LayersModel) {
  let weightIndex = 0

  model.layers.forEach((layer) => {
    if (!isDenseLayer(layer)) return

    const existingWeights = layer.getWeights()
    layer.setWeights(existingWeights.map(() => baseDenseWeights[weightIndex++].clone()))
  })
}

export function getMnistDenseWeights(model: tf.LayersModel): MnistDenseWeights {
  const weights: MnistDenseWeights = {}

  model.layers.forEach((layer) => {
    if (!isDenseLayer(layer)) return

    layer.getWeights().forEach((weight, index) => {
      weights[`${layer.name}_${index}`] = Array.from(weight.dataSync()).map((value) =>
        Number(value.toFixed(7)),
      )
    })
  })

  return weights
}

export async function setMnistDenseWeights(
  weights: MnistDenseWeights,
  targetModel?: tf.LayersModel,
) {
  const model = targetModel ?? (await loadMnistModel())

  model.layers.forEach((layer) => {
    if (!isDenseLayer(layer)) return

    const existingWeights = layer.getWeights()
    const nextWeights = existingWeights.map((weight, index) => {
      const key = `${layer.name}_${index}`
      return weights[key] ? tf.tensor(weights[key], weight.shape) : weight
    })
    layer.setWeights(nextWeights)
  })
}

export async function evaluateMnistTestAccuracy(targetModel?: tf.LayersModel) {
  const model = targetModel ?? (await loadMnistModel())
  const response = await fetch('/models/mnist-model/test_data.json')
  if (!response.ok) {
    throw new Error('Failed to load MNIST test data.')
  }

  const { xs, ys } = (await response.json()) as { xs: number[][]; ys: number[] }
  const xsTensor = tf.tensor2d(xs).div(255).reshape([ys.length, 28, 28, 1]) as tf.Tensor4D
  const output = model.predict(xsTensor) as tf.Tensor
  const predictions = output.argMax(-1)
  const labels = tf.tensor1d(ys, 'int32')

  try {
    const correct = (await predictions.equal(labels).sum().data())[0]
    return correct / ys.length
  } finally {
    xsTensor.dispose()
    output.dispose()
    predictions.dispose()
    labels.dispose()
  }
}

export async function predictMnist(canvas: HTMLCanvasElement): Promise<MnistPredictionResult> {
  const model = await loadMnistModel()
  const activePixelCount = countActivePixels(canvas)

  const tensor = canvasToTensor(canvas)
  const output = model.predict(tensor) as tf.Tensor
  const values = Array.from(await output.data())

  tensor.dispose()
  output.dispose()

  const topCandidates = values
    .map((score, index) => ({ digit: String(index), score }))
    .sort((left, right) => right.score - left.score)
    .slice(0, 3)

  return {
    activePixelCount,
    topCandidates,
  }
}
