/**
 * 이미지 → TF.js 텐서 전처리 유틸리티
 *
 * 역할:
 * - HTMLImageElement 또는 URL 문자열을 받아 MobileNet 입력 규격(224×224×3)의
 *   4D 텐서 배치로 변환한다.
 * - 데이터셋(1차 편향 / 2차 확장) 이미지 일괄 변환에 사용.
 */
import * as tf from '@tensorflow/tfjs'
import { IMAGE_SIZE } from './modelLoader'

/**
 * 단일 HTMLImageElement → [1, 224, 224, 3] 텐서로 변환
 */
export function imageToTensor(img: HTMLImageElement): tf.Tensor4D {
  return tf.tidy(() => {
    return tf.browser
      .fromPixels(img)
      .resizeBilinear([IMAGE_SIZE, IMAGE_SIZE])
      .expandDims(0)
      .toFloat() as tf.Tensor4D
  })
}

/**
 * 여러 HTMLImageElement → [N, 224, 224, 3] 배치 텐서로 변환
 */
export function imagesToBatch(images: HTMLImageElement[]): tf.Tensor4D {
  return tf.tidy(() => {
    const tensors = images.map((img) =>
      tf.browser
        .fromPixels(img)
        .resizeBilinear([IMAGE_SIZE, IMAGE_SIZE])
        .toFloat() as tf.Tensor3D,
    )
    return tf.stack(tensors) as tf.Tensor4D
  })
}

/**
 * URL → HTMLImageElement 로드 (CORS 대응)
 */
export function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = (e) => reject(new Error(`이미지 로드 실패: ${url} / ${e}`))
    img.src = url
  })
}

/**
 * URL 배열 → 배치 텐서 [N, 224, 224, 3]
 *
 * @example
 * ```ts
 * const catUrls = ['/data/cat01.jpg', '/data/cat02.jpg']
 * const dogUrls = ['/data/dog01.jpg', '/data/dog02.jpg']
 * const batch = await urlsToBatch([...catUrls, ...dogUrls])
 * // batch.shape → [4, 224, 224, 3]
 * ```
 */
export async function urlsToBatch(urls: string[]): Promise<tf.Tensor4D> {
  const images = await Promise.all(urls.map(loadImage))
  return imagesToBatch(images)
}

/**
 * 라벨 배열 → 1D 텐서 (sparseCategoricalCrossentropy용)
 *
 * @param labels  각 이미지의 클래스 인덱스 (0=고양이, 1=강아지)
 */
export function labelsToTensor(labels: number[]): tf.Tensor1D {
  return tf.tensor1d(labels, 'float32')
}
