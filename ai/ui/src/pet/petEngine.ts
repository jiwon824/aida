import * as tf from '@tensorflow/tfjs'

let classifier: tf.LayersModel | null = null

export async function loadMobileNet(): Promise<void> {
  // MobileNet 로드 (추후 구현)
}

export async function predict(imageElement: HTMLImageElement): Promise<string> {
  if (!classifier) throw new Error('모델이 로드되지 않았습니다')
  return ''
}

export async function train(
  samples: { image: HTMLImageElement; label: string }[],
  onProgress: (epoch: number, acc: number) => void
): Promise<void> {
  // Dense Head 학습 (추후 구현)
}
