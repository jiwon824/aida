/*
 * mnistEngine.ts
 * 브라우저에서 MNIST 모델 로드, 예측, Dense Head 재학습을 담당한다.
 * Conv 레이어는 동결하고 Dense Head만 사용자 데이터로 재학습한다.
 * 저장소 접근은 Repository(sampleRepo, weightRepo)를 통해서만 수행한다
 * → 저장 구현(IndexedDB/HTTP)이 바뀌어도 이 파일은 변경되지 않는다.
 * 재학습 시 항상 base Dense로 리셋 후 전체 누적 샘플로 학습 (Catastrophic Forgetting 방지)
 *
 * loadModel(url)              - 모델 로드 + Conv 동결 + 저장소 샘플 복원 + 가중치 복원
 * predict(canvas)             - 캔버스 → 숫자(0~9) 예측
 * collectSample(canvas, label)- 샘플 수집 (메모리 + 저장소 동시 저장)
 * getSampleCount()            - 현재 누적 샘플 수
 * getSamplePreviews()         - 샘플 미리보기 목록 (모달용)
 * removeSamples(indices)      - 선택 샘플 삭제 (메모리 + 저장소)
 * clearSavedSamples()         - 전체 샘플 삭제 (메모리 + 저장소)
 * trainDenseHead(cb)          - base Dense 리셋 → 전체 누적 샘플로 재학습 → 가중치 저장
 * evaluateAccuracy()          - 공통 테스트셋 1,000장으로 정확도 평가
 * getDenseWeights()           - Dense 가중치 추출
 * setDenseWeights(w)          - Dense 가중치 복원
 * saveWeightsToLocal()        - Dense 가중치 저장
 * loadWeightsFromLocal()      - 저장된 Dense 가중치 복원 (없으면 false)
 * clearWeightsFromLocal()     - 저장된 Dense 가중치 삭제
 */

import * as tf from "@tensorflow/tfjs"
import { sampleRepo } from "./repositories/sampleRepository"
import { weightRepo } from "./repositories/weightRepository"

type Sample = { xs: tf.Tensor4D; label: number; imageUrl: string; dbId?: number }

let model: tf.LayersModel | null = null
let baseDenseWeights: tf.Tensor[] = [] // base Dense 가중치 (재학습마다 리셋용)
const samples: Sample[] = []

// 캔버스 → (1, 28, 28, 1) float32 텐서
function canvasToTensor(canvas: HTMLCanvasElement): tf.Tensor4D {
  return tf.tidy(
    () =>
      tf.browser
        .fromPixels(canvas, 1)
        .resizeBilinear([28, 28])
        .toFloat()
        .div(255.0)
        .mul(-1)
        .add(1) // 색 반전: 흰배경/검은글씨 → 검은배경/흰글씨 (MNIST 형식)
        .expandDims(0) as tf.Tensor4D,
  )
}

// imageUrl(base64 또는 presigned URL) → (1, 28, 28, 1) 텐서
// 서버에서 받은 URL이든 IndexedDB의 base64든 동일하게 처리
function imageUrlToTensor(imageUrl: string): Promise<tf.Tensor4D> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      const canvas = document.createElement("canvas")
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext("2d")
      if (!ctx) return reject(new Error("canvas context 생성 실패"))
      ctx.drawImage(img, 0, 0)
      resolve(canvasToTensor(canvas))
    }
    img.onerror = () => reject(new Error("이미지 로드 실패"))
    img.src = imageUrl
  })
}

// TF.js 모델 로드, Conv 동결, base Dense 저장, 저장소에서 샘플·가중치 복원
export async function loadModel(modelUrl: string): Promise<boolean> {
  model = await tf.loadLayersModel(modelUrl)

  model.layers.forEach((layer) => {
    if (layer.name.startsWith("conv") || layer.name.startsWith("max_pooling")) {
      layer.trainable = false
    }
  })

  model.compile({
    optimizer: tf.train.adam(0.001),
    loss: "categoricalCrossentropy",
    metrics: ["accuracy"],
  })

  // 기본 Dense 가중치 메모리에 보관 (재학습 전 리셋용)
  baseDenseWeights.forEach((w) => w.dispose())
  baseDenseWeights = model.layers
    .filter((l) => l.name.startsWith("dense"))
    .flatMap((l) => l.getWeights().map((w) => w.clone()))

  // 이전 세션 샘플 복원
  await loadSamplesFromRepo()

  // 이전 세션 Dense 가중치 복원, 반환값으로 UI에 알림
  return await loadWeightsFromLocal()
}

// 캔버스 이미지를 모델에 넣어 숫자(0~9)와 확률 반환
export async function predict(canvas: HTMLCanvasElement): Promise<{ digit: number; confidence: number }> {
  if (!model) throw new Error("모델이 로드되지 않았습니다")

  const tensor = canvasToTensor(canvas)
  const output = model.predict(tensor) as tf.Tensor
  const probs = await output.data()
  const digit = await output.argMax(-1).data()

  tensor.dispose()
  output.dispose()

  return { digit: digit[0], confidence: probs[digit[0]] }
}

// 샘플 수집 — 메모리 + 저장소에 동시 저장 (서버 계약: imageUrl만 저장)
export async function collectSample(canvas: HTMLCanvasElement, label: number): Promise<void> {
  const xs = canvasToTensor(canvas)
  const imageUrl = canvas.toDataURL()

  const dbId = await sampleRepo.add({ label, imageUrl })
  samples.push({ xs, label, imageUrl, dbId })
}

// 저장소의 샘플을 메모리로 복원 — imageUrl에서 텐서로 변환
// 서버 연동 시 imageUrl이 presigned URL로 바뀌어도 동일 로직으로 동작
async function loadSamplesFromRepo(): Promise<void> {
  samples.forEach((s) => s.xs.dispose())
  samples.length = 0

  const stored = await sampleRepo.getAll()
  await Promise.all(
    stored.map(async ({ id, label, imageUrl }) => {
      const xs = await imageUrlToTensor(imageUrl)
      samples.push({ xs, label, imageUrl, dbId: id })
    })
  )
}

export function getSampleCount(): number {
  return samples.length
}

// 샘플 미리보기 목록 (모달 썸네일용)
export function getSamplePreviews(): { index: number; label: number; imageUrl: string }[] {
  return samples.map((s, i) => ({ index: i, label: s.label, imageUrl: s.imageUrl }))
}

// 선택한 인덱스의 샘플을 메모리 + 저장소에서 삭제
export async function removeSamples(indices: number[]): Promise<void> {
  const toRemove = new Set(indices)

  const dbIds = samples
    .filter((_, i) => toRemove.has(i))
    .map((s) => s.dbId)
    .filter((id): id is number => id !== undefined)

  await Promise.all(dbIds.map((id) => sampleRepo.delete(id)))

  const removed = samples.filter((_, i) => toRemove.has(i))
  removed.forEach((s) => s.xs.dispose())
  samples.splice(0, samples.length, ...samples.filter((_, i) => !toRemove.has(i)))
}

// 전체 샘플 삭제 — 메모리 + 저장소
export async function clearSavedSamples(): Promise<void> {
  await sampleRepo.clear()
  samples.forEach((s) => s.xs.dispose())
  samples.length = 0
}

// 글씨 영역의 무게중심을 28x28 중앙으로 이동
function centerTensor(t: tf.Tensor3D): tf.Tensor3D {
  return tf.tidy(() => {
    const img = t.squeeze([2]) as tf.Tensor2D
    const indices = tf.range(0, 28)
    const total = img.sum()

    const rowCenter = img.sum(1).mul(indices).sum().div(total).arraySync() as number
    const colCenter = img.sum(0).mul(indices).sum().div(total).arraySync() as number

    const dy = Math.round(14 - rowCenter)
    const dx = Math.round(14 - colCenter)

    const rowTop    = Math.max(0, dy)
    const rowBottom = Math.max(0, -dy)
    const colLeft   = Math.max(0, dx)
    const colRight  = Math.max(0, -dx)

    return t
      .pad([[rowTop, rowBottom], [colLeft, colRight], [0, 0]])
      .slice([rowBottom, colRight, 0], [28, 28, 1]) as tf.Tensor3D
  })
}

// 텐서 1장 → 원본 포함 17장으로 증강
function augment(tensor: tf.Tensor4D): tf.Tensor4D[] {
  return tf.tidy(() => {
    const base = tensor.squeeze([0]) as tf.Tensor3D
    const D = 3
    const ANGLE = Math.PI * 15 / 180

    const shiftLeft      = base.pad([[0,0],[0,D],[0,0]]).slice([0,D,0],[28,28,1]) as tf.Tensor3D
    const shiftRight     = base.pad([[0,0],[D,0],[0,0]]).slice([0,0,0],[28,28,1]) as tf.Tensor3D
    const shiftUp        = base.pad([[0,D],[0,0],[0,0]]).slice([D,0,0],[28,28,1]) as tf.Tensor3D
    const shiftDown      = base.pad([[D,0],[0,0],[0,0]]).slice([0,0,0],[28,28,1]) as tf.Tensor3D
    const shiftUpLeft    = base.pad([[0,D],[0,D],[0,0]]).slice([D,D,0],[28,28,1]) as tf.Tensor3D
    const shiftUpRight   = base.pad([[0,D],[D,0],[0,0]]).slice([D,0,0],[28,28,1]) as tf.Tensor3D
    const shiftDownLeft  = base.pad([[D,0],[0,D],[0,0]]).slice([0,D,0],[28,28,1]) as tf.Tensor3D
    const shiftDownRight = base.pad([[D,0],[D,0],[0,0]]).slice([0,0,0],[28,28,1]) as tf.Tensor3D

    const noise          = base.add(tf.randomNormal([28,28,1], 0, 0.05)).clipByValue(0, 1) as tf.Tensor3D
    const centered       = centerTensor(base)

    const base4d = base.expandDims(0) as tf.Tensor4D
    const rotateLeft  = tf.image.rotateWithOffset(base4d, ANGLE).squeeze([0]) as tf.Tensor3D
    const rotateRight = tf.image.rotateWithOffset(base4d, -ANGLE).squeeze([0]) as tf.Tensor3D

    const zoomOut = tf.image
      .resizeBilinear(base4d, [25, 25])
      .pad([[0,0],[1,2],[1,2],[0,0]])
      .squeeze([0]) as tf.Tensor3D

    const zoomIn = tf.image
      .resizeBilinear(base4d, [31, 31])
      .slice([0, 1, 1, 0], [1, 28, 28, 1])
      .squeeze([0]) as tf.Tensor3D

    const thicker = tf.maxPool(base4d, [3, 3], 1, 'same').squeeze([0]) as tf.Tensor3D
    const thinner = tf
      .maxPool(base4d.mul(-1).add(1) as tf.Tensor4D, [3, 3], 1, 'same')
      .mul(-1).add(1)
      .squeeze([0]) as tf.Tensor3D

    return [
      base,
      shiftLeft, shiftRight, shiftUp, shiftDown,
      shiftUpLeft, shiftUpRight, shiftDownLeft, shiftDownRight,
      noise, centered,
      rotateLeft, rotateRight,
      zoomOut, zoomIn,
      thicker, thinner,
    ].map((t) => t.expandDims(0) as tf.Tensor4D)
  })
}

// base Dense로 리셋 후 전체 누적 샘플로 재학습 (Catastrophic Forgetting 방지)
export async function trainDenseHead(
  onProgress: (epoch: number, loss: number, acc: number) => void,
): Promise<void> {
  if (!model) throw new Error("모델이 로드되지 않았습니다")
  if (samples.length === 0) throw new Error("학습 샘플이 없습니다")

  // Dense를 기본 가중치로 리셋
  let weightIdx = 0
  model.layers.forEach((layer) => {
    if (layer.name.startsWith("dense")) {
      const existing = layer.getWeights()
      layer.setWeights(existing.map(() => baseDenseWeights[weightIdx++].clone()))
    }
  })

  model.compile({
    optimizer: tf.train.adam(0.001),
    loss: "categoricalCrossentropy",
    metrics: ["accuracy"],
  })

  // 전체 누적 샘플 증강
  const augmentedXs: tf.Tensor4D[] = []
  const augmentedLabels: number[] = []

  samples.forEach(({ xs, label }) => {
    const variants = augment(xs)
    augmentedXs.push(...variants)
    augmentedLabels.push(...Array(variants.length).fill(label))
  })

  const xs = tf.concat(augmentedXs, 0)
  const ys = tf.oneHot(augmentedLabels, 10).toFloat()

  augmentedXs.forEach((t) => t.dispose())

  await model.fit(xs, ys, {
    epochs: 15,
    batchSize: 16,
    callbacks: {
      onEpochEnd: async (epoch, logs) => {
        onProgress(epoch + 1, logs?.loss ?? 0, logs?.acc ?? 0)
      },
    },
  })

  xs.dispose()
  ys.dispose()

  // 학습 완료 후 Dense 가중치 저장 (샘플은 유지 — 다음 학습에서 누적 사용)
  await saveWeightsToLocal()
}

// 공통 테스트셋(1,000장)으로 현재 모델 정확도 평가
export async function evaluateAccuracy(): Promise<number> {
  if (!model) throw new Error("모델이 로드되지 않았습니다")

  const res = await fetch("/models/mnist-model/test_data.json")
  const { xs, ys } = (await res.json()) as { xs: number[][]; ys: number[] }

  const xsTensor = tf.tensor2d(xs).div(255).reshape([1000, 28, 28, 1]) as tf.Tensor4D
  const output = model.predict(xsTensor) as tf.Tensor
  const predictions = output.argMax(-1)
  const labels = tf.tensor1d(ys, "int32")

  const correct = (await predictions.equal(labels).sum().data())[0]

  xsTensor.dispose()
  output.dispose()
  predictions.dispose()
  labels.dispose()

  return correct / ys.length
}

// Dense 레이어 가중치만 추출
// 모델은 Float32(7자리)로 학습되지만 JS는 모든 숫자를 Float64로 다뤄
// JSON 직렬화 시 17자리짜리 노이즈가 붙어 크기가 ~2배 부풀어 오른다.
// 7자리로 반올림해 JSON 크기를 ~50% 감소시키며, 정확도 손실은 없음
// (Float32 정밀도와 동일).
export function getDenseWeights(): Record<string, number[]> {
  if (!model) throw new Error("모델이 로드되지 않았습니다")

  const weights: Record<string, number[]> = {}
  model.layers.forEach((layer) => {
    if (layer.name.startsWith("dense")) {
      layer.getWeights().forEach((w, i) => {
        weights[`${layer.name}_${i}`] = Array.from(w.dataSync())
          .map((n) => Number(n.toFixed(7)))
      })
    }
  })
  return weights
}

// 외부에서 받은 Dense 가중치를 모델에 적용
export async function setDenseWeights(
  weights: Record<string, number[]>,
): Promise<void> {
  if (!model) throw new Error("모델이 로드되지 않았습니다")

  for (const layer of model.layers) {
    if (!layer.name.startsWith("dense")) continue
    const existing = layer.getWeights()
    const tensors = existing.map((w, i) => {
      const key = `${layer.name}_${i}`
      return weights[key] ? tf.tensor(weights[key], w.shape) : w
    })
    layer.setWeights(tensors)
  }
}

// Dense 가중치 저장 (저장소 위임)
export async function saveWeightsToLocal(): Promise<void> {
  await weightRepo.save(getDenseWeights())
}

// 저장된 Dense 가중치 복원, 없으면 false 반환
export async function loadWeightsFromLocal(): Promise<boolean> {
  const weights = await weightRepo.load()
  if (!weights) return false
  await setDenseWeights(weights)
  return true
}

// 저장된 Dense 가중치 삭제
export async function clearWeightsFromLocal(): Promise<void> {
  await weightRepo.clear()
}
