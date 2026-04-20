import * as tf from '@tensorflow/tfjs'

let model: tf.LayersModel | null = null

export async function loadModel(modelUrl: string): Promise<void> {
  model = await tf.loadLayersModel(modelUrl)
}

export async function predict(canvas: HTMLCanvasElement): Promise<number> {
  if (!model) throw new Error('모델이 로드되지 않았습니다')

  const tensor = tf.tidy(() => {
    return tf.browser
      .fromPixels(canvas, 1)
      .resizeBilinear([28, 28])
      .toFloat()
      .div(255.0)
      .expandDims(0)
  })

  const output = model.predict(tensor) as tf.Tensor
  const result = await output.argMax(-1).data()

  tensor.dispose()
  output.dispose()

  return result[0]
}
