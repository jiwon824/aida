/**
 * MobileNet v2 Feature Extractor 로더
 *
 * 역할:
 * 1. TFHub에서 MobileNet v2 GraphModel을 브라우저에 로드
 * 2. 중간 레이어(feature vector) 출력을 추출하는 헬퍼 제공
 * 3. 분류기 Head 생성 (전이 학습용)
 *
 * 의존: @tensorflow/tfjs (4.22.0)
 */
import * as tf from '@tensorflow/tfjs'

/* ──────────── 상수 ──────────── */

/** MobileNet v2 Feature Vector (1280-d) */
const MOBILENET_URL =
  'https://tfhub.dev/google/tfjs-model/imagenet/mobilenet_v2_100_224/feature_vector/3/default/1'

/** 입력 이미지 크기 (MobileNet v2 기본) */
export const IMAGE_SIZE = 224

/** Feature 벡터 차원 */
export const FEATURE_DIM = 1280

/* ──────────── 타입 ──────────── */

export interface FeatureExtractor {
  /** MobileNet v2 GraphModel (Feature Vector) */
  model: tf.GraphModel
  /** 이미지 텐서 → 1280-d Feature 벡터 */
  extractFeatures: (images: tf.Tensor4D) => tf.Tensor2D
  /** 메모리 해제 */
  dispose: () => void
}

export interface Classifier {
  /** Dense 분류기 Head (Sequential) */
  model: tf.Sequential
  /** 학습 함수 */
  train: (
    features: tf.Tensor2D,
    labels: tf.Tensor1D,
    onEpochEnd?: (epoch: number, logs?: tf.Logs) => void,
  ) => Promise<tf.History>
  /** 예측 함수 */
  predict: (features: tf.Tensor2D) => tf.Tensor2D
  /** 메모리 해제 */
  dispose: () => void
}

/* ──────────── Feature Extractor ──────────── */

/**
 * MobileNet v2를 TFHub에서 로드하고 Feature Extractor를 반환한다.
 *
 * @example
 * ```ts
 * const extractor = await loadFeatureExtractor()
 * const features = extractor.extractFeatures(imageBatch) // [N, 1280]
 * ```
 */
export async function loadFeatureExtractor(): Promise<FeatureExtractor> {
  const model = await tf.loadGraphModel(MOBILENET_URL, { fromTFHub: true })

  const extractFeatures = (images: tf.Tensor4D): tf.Tensor2D => {
    return tf.tidy(() => {
      // MobileNet v2 입력 정규화: [0,255] → [-1,1]
      const normalized = images.div(127.5).sub(1)
      // GraphModel.predict → feature vector [N, 1280]
      const output = model.predict(normalized)
      // predict는 Tensor | Tensor[] 를 반환하므로 단일 텐서로 캐스팅
      const featureTensor = Array.isArray(output) ? output[0] : output
      return featureTensor as tf.Tensor2D
    })
  }

  const dispose = () => {
    model.dispose()
  }

  return { model, extractFeatures, dispose }
}

/* ──────────── Classifier Head ──────────── */

/**
 * 이진 분류기 Head (고양이 vs 강아지)를 생성한다.
 *
 * MobileNet Feature Vector(1280-d) 위에 올리는 가벼운 Dense 레이어.
 * 전이 학습의 핵심: MobileNet 가중치는 고정(freeze), 이 Head만 학습.
 *
 * @param numClasses  분류 클래스 수 (기본 2: 고양이/강아지)
 * @param learningRate  학습률 (기본 0.001)
 */
export function createClassifierHead(
  numClasses = 2,
  learningRate = 0.001,
): Classifier {
  const model = tf.sequential()

  // Hidden Dense → ReLU
  model.add(
    tf.layers.dense({
      inputShape: [FEATURE_DIM],
      units: 128,
      activation: 'relu',
    }),
  )

  // Dropout (과적합 방지)
  model.add(tf.layers.dropout({ rate: 0.3 }))

  // Output Dense → Softmax
  model.add(
    tf.layers.dense({
      units: numClasses,
      activation: 'softmax',
    }),
  )

  model.compile({
    optimizer: tf.train.adam(learningRate),
    loss: 'sparseCategoricalCrossentropy',
    metrics: ['accuracy'],
  })

  const train = async (
    features: tf.Tensor2D,
    labels: tf.Tensor1D,
    onEpochEnd?: (epoch: number, logs?: tf.Logs) => void,
  ): Promise<tf.History> => {
    return model.fit(features, labels, {
      epochs: 20,
      batchSize: 16,
      validationSplit: 0.2,
      shuffle: true,
      callbacks: onEpochEnd ? { onEpochEnd } : undefined,
    })
  }

  const predict = (features: tf.Tensor2D): tf.Tensor2D => {
    return model.predict(features) as tf.Tensor2D
  }

  const dispose = () => {
    model.dispose()
  }

  return { model, train, predict, dispose }
}
