import * as tf from '@tensorflow/tfjs'

let cachedModel: tf.LayersModel | null = null
let loadingPromise: Promise<tf.LayersModel> | null = null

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

export async function loadMnistModel() {
  if (cachedModel) {
    return cachedModel
  }

  if (!loadingPromise) {
    loadingPromise = tf.loadLayersModel('/models/mnist-model/model.json').then((model) => {
      cachedModel = model
      return model
    })
  }

  return loadingPromise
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
