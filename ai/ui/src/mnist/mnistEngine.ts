/*
 * mnistEngine.ts
 * 브라우저에서 MNIST 모델 로드, 예측, Dense Head 재학습을 담당한다.
 * Conv 레이어는 동결하고 Dense Head만 사용자 데이터로 재학습한다.
 * Dense 가중치만 추출해 Spring 서버에 저장/복원할 수 있다.
 *
 * loadModel(url)              - TF.js 모델 로드 + Conv 동결 + IndexedDB 가중치 자동 복원
 * predict(canvas)             - 캔버스 → 숫자(0~9) 예측
 * collectSample(canvas, label)- 재학습용 샘플 수집 (imageUrl 포함)
 * getSampleCount()            - 수집된 샘플 수
 * getSamplePreviews()         - 샘플 미리보기 목록 반환 (모달용)
 * removeSamples(indices)      - 선택한 인덱스의 샘플 삭제
 * clearSamples()              - 수집 샘플 전체 초기화
 * trainDenseHead(cb)          - Dense Head 재학습 + IndexedDB 자동 저장 + 샘플 자동 초기화
 * getDenseWeights()           - Dense 가중치 추출 (서버 저장용)
 * setDenseWeights(w)          - Dense 가중치 복원 (서버 로드용)
 * saveWeightsToLocal()        - Dense 가중치를 IndexedDB에 저장
 * loadWeightsFromLocal()      - IndexedDB에서 Dense 가중치 복원 (없으면 false 반환)
 * clearWeightsFromLocal()     - IndexedDB 가중치 삭제
 */

import * as tf from "@tensorflow/tfjs";

let model: tf.LayersModel | null = null;
const samples: { xs: tf.Tensor4D; label: number; imageUrl: string }[] = [];

const DB_NAME = "mnist_db";
const DB_VERSION = 1;
const STORE_NAME = "weights";
const WEIGHTS_KEY = "dense_weights";

// IndexedDB 열기 (없으면 생성)
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE_NAME);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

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
  );
}

// TF.js 모델 로드, Conv/MaxPooling 레이어 동결, localStorage 가중치 자동 복원
export async function loadModel(modelUrl: string): Promise<boolean> {
  model = await tf.loadLayersModel(modelUrl);

  model.layers.forEach((layer) => {
    if (layer.name.startsWith("conv") || layer.name.startsWith("max_pooling")) {
      layer.trainable = false;
    }
  });

  model.compile({
    optimizer: tf.train.adam(0.001),
    loss: "categoricalCrossentropy",
    metrics: ["accuracy"],
  });

  // 저장된 가중치가 있으면 자동 복원, 반환값으로 UI에 알림
  return await loadWeightsFromLocal();
}

// 캔버스 이미지를 모델에 넣어 숫자(0~9)와 확률 반환
export async function predict(canvas: HTMLCanvasElement): Promise<{ digit: number; confidence: number }> {
  if (!model) throw new Error("모델이 로드되지 않았습니다");

  const tensor = canvasToTensor(canvas);
  const output = model.predict(tensor) as tf.Tensor;
  const probs = await output.data()         // 0~9 각 숫자의 확률값
  const digit = await output.argMax(-1).data()

  tensor.dispose();
  output.dispose();

  return { digit: digit[0], confidence: probs[digit[0]] };
}

// 사용자가 그린 캔버스와 정답 레이블을 재학습용으로 저장 (미리보기용 이미지 URL 포함)
export function collectSample(canvas: HTMLCanvasElement, label: number): void {
  const tensor = canvasToTensor(canvas);
  const imageUrl = canvas.toDataURL();
  samples.push({ xs: tensor, label, imageUrl });
}

// 샘플 미리보기 목록 반환 (모달에서 썸네일 표시용)
export function getSamplePreviews(): { index: number; label: number; imageUrl: string }[] {
  return samples.map((s, i) => ({ index: i, label: s.label, imageUrl: s.imageUrl }));
}

// 선택한 인덱스의 샘플 삭제 (텐서 메모리 해제 포함)
export function removeSamples(indices: number[]): void {
  const toRemove = new Set(indices);
  const removed = samples.filter((_, i) => toRemove.has(i));
  removed.forEach((s) => s.xs.dispose());
  samples.splice(0, samples.length, ...samples.filter((_, i) => !toRemove.has(i)));
}

export function getSampleCount(): number {
  return samples.length;
}

// 수집된 샘플 전체 삭제 (메모리 해제 포함)
export function clearSamples(): void {
  samples.forEach((s) => s.xs.dispose());
  samples.length = 0;
}

// 글씨 영역의 무게중심을 28x28 중앙으로 이동
function centerTensor(t: tf.Tensor3D): tf.Tensor3D {
  return tf.tidy(() => {
    const img = t.squeeze([2]) as tf.Tensor2D  // (28,28)
    const indices = tf.range(0, 28)
    const total = img.sum()

    // 행/열 방향 픽셀 합으로 무게중심 계산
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

// 텐서 1장 → 원본 포함 11장으로 증강 (8방향 이동 + 노이즈 + 중앙정렬)
function augment(tensor: tf.Tensor4D): tf.Tensor4D[] {
  return tf.tidy(() => {
    const base = tensor.squeeze([0]) as tf.Tensor3D; // (28,28,1)
    const D = 3; // 이동 픽셀 수

    // 상하좌우 4방향 이동
    const shiftLeft  = base.pad([[0,0],[0,D],[0,0]]).slice([0,D,0],[28,28,1]) as tf.Tensor3D
    const shiftRight = base.pad([[0,0],[D,0],[0,0]]).slice([0,0,0],[28,28,1]) as tf.Tensor3D
    const shiftUp    = base.pad([[0,D],[0,0],[0,0]]).slice([D,0,0],[28,28,1]) as tf.Tensor3D
    const shiftDown  = base.pad([[D,0],[0,0],[0,0]]).slice([0,0,0],[28,28,1]) as tf.Tensor3D

    // 대각선 4방향 이동: 좌상, 우상, 좌하, 우하
    const shiftUpLeft    = base.pad([[0,D],[0,D],[0,0]]).slice([D,D,0],[28,28,1]) as tf.Tensor3D
    const shiftUpRight   = base.pad([[0,D],[D,0],[0,0]]).slice([D,0,0],[28,28,1]) as tf.Tensor3D
    const shiftDownLeft  = base.pad([[D,0],[0,D],[0,0]]).slice([0,D,0],[28,28,1]) as tf.Tensor3D
    const shiftDownRight = base.pad([[D,0],[D,0],[0,0]]).slice([0,0,0],[28,28,1]) as tf.Tensor3D

    // 노이즈: 랜덤 픽셀값 추가 후 0~1 클리핑
    const noise = base.add(tf.randomNormal([28,28,1], 0, 0.05)).clipByValue(0, 1) as tf.Tensor3D

    // 중앙 정렬: 글씨 무게중심을 캔버스 중앙으로 이동
    const centered = centerTensor(base)

    return [
      base,
      shiftLeft, shiftRight, shiftUp, shiftDown,
      shiftUpLeft, shiftUpRight, shiftDownLeft, shiftDownRight,
      noise, centered,
    ].map(t => t.expandDims(0) as tf.Tensor4D)
  })
}

// Dense Head만 재학습 (Conv는 동결 상태), 학습 전 데이터 증강 적용
export async function trainDenseHead(
  onProgress: (epoch: number, loss: number, acc: number) => void,
): Promise<void> {
  if (!model) throw new Error("모델이 로드되지 않았습니다");
  if (samples.length === 0) throw new Error("학습 샘플이 없습니다");

  // 원본 샘플을 증강해서 6배로 늘림
  const augmentedXs: tf.Tensor4D[] = [];
  const augmentedLabels: number[] = [];

  samples.forEach(({ xs, label }) => {
    const variants = augment(xs);
    augmentedXs.push(...variants);
    augmentedLabels.push(...Array(variants.length).fill(label));
  });

  const xs = tf.concat(augmentedXs, 0);
  const ys = tf.oneHot(augmentedLabels, 10).toFloat();

  // 증강 텐서 메모리 해제
  augmentedXs.forEach((t) => t.dispose());

  await model.fit(xs, ys, {
    epochs: 10,
    batchSize: 16,
    callbacks: {
      onEpochEnd: async (epoch, logs) => {
        onProgress(epoch + 1, logs?.loss ?? 0, logs?.acc ?? 0);
      },
    },
  });

  xs.dispose();
  ys.dispose();

  // 재학습 완료 후 가중치를 IndexedDB에 자동 저장
  await saveWeightsToLocal();

  // 중복 학습 방지: 학습에 사용한 샘플 초기화
  clearSamples();
}

// 공통 테스트셋(1,000장)으로 현재 모델 정확도 평가
export async function evaluateAccuracy(): Promise<number> {
  if (!model) throw new Error("모델이 로드되지 않았습니다");

  const res = await fetch("/models/mnist-model/test_data.json");
  const { xs, ys } = await res.json() as { xs: number[][]; ys: number[] };

  // uint8(0~255) → float32(0~1), (1000, 784) → (1000, 28, 28, 1)
  const xsTensor = tf.tensor2d(xs).div(255).reshape([1000, 28, 28, 1]) as tf.Tensor4D;
  const output = model.predict(xsTensor) as tf.Tensor;
  const predictions = output.argMax(-1);
  const labels = tf.tensor1d(ys, "int32");

  const correct = (await predictions.equal(labels).sum().data())[0];

  xsTensor.dispose();
  output.dispose();
  predictions.dispose();
  labels.dispose();

  return correct / ys.length;
}

// Dense 레이어 가중치만 추출 → Spring 서버 DB 저장용
export function getDenseWeights(): Record<string, number[]> {
  if (!model) throw new Error("모델이 로드되지 않았습니다");

  const weights: Record<string, number[]> = {};
  model.layers.forEach((layer) => {
    if (layer.name.startsWith("dense")) {
      layer.getWeights().forEach((w, i) => {
        weights[`${layer.name}_${i}`] = Array.from(w.dataSync());
      });
    }
  });
  return weights;
}

// Spring 서버에서 받아온 Dense 가중치를 모델에 적용
export async function setDenseWeights(
  weights: Record<string, number[]>,
): Promise<void> {
  if (!model) throw new Error("모델이 로드되지 않았습니다");

  for (const layer of model.layers) {
    if (!layer.name.startsWith("dense")) continue;
    const existing = layer.getWeights();
    const tensors = existing.map((w, i) => {
      const key = `${layer.name}_${i}`;
      return weights[key] ? tf.tensor(weights[key], w.shape) : w;
    });
    layer.setWeights(tensors);
  }
}

// Dense 가중치를 IndexedDB에 저장
export async function saveWeightsToLocal(): Promise<void> {
  const weights = getDenseWeights();
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(weights, WEIGHTS_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// IndexedDB에서 Dense 가중치 복원, 저장된 값이 없으면 false 반환
export async function loadWeightsFromLocal(): Promise<boolean> {
  const db = await openDB();
  const weights = await new Promise<Record<string, number[]> | undefined>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).get(WEIGHTS_KEY);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  if (!weights) return false;
  await setDenseWeights(weights);
  return true;
}

// IndexedDB에서 Dense 가중치 삭제
export async function clearWeightsFromLocal(): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(WEIGHTS_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
