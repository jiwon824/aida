/*
 * mnistEngine.ts
 * 브라우저에서 MNIST 모델 로드, 예측, Dense Head 재학습을 담당한다.
 * Conv 레이어는 동결하고 Dense Head만 사용자 데이터로 재학습한다.
 * 사용자 샘플은 IndexedDB에 누적 저장되어 세션을 넘어 유지된다.
 * 재학습 시 항상 base Dense로 리셋 후 전체 누적 샘플로 학습 (Catastrophic Forgetting 방지)
 *
 * loadModel(url)              - 모델 로드 + Conv 동결 + DB 샘플 복원 + Dense 가중치 복원
 * predict(canvas)             - 캔버스 → 숫자(0~9) 예측
 * collectSample(canvas, label)- 샘플 수집 (메모리 + IndexedDB 동시 저장)
 * getSampleCount()            - 현재 누적 샘플 수
 * getSamplePreviews()         - 샘플 미리보기 목록 (모달용)
 * removeSamples(indices)      - 선택 샘플 삭제 (메모리 + DB)
 * clearSavedSamples()         - 전체 샘플 삭제 (메모리 + DB)
 * trainDenseHead(cb)          - base Dense 리셋 → 전체 누적 샘플로 재학습 → 가중치 저장
 * evaluateAccuracy()          - 공통 테스트셋 1,000장으로 정확도 평가
 * getDenseWeights()           - Dense 가중치 추출 (서버 저장용)
 * setDenseWeights(w)          - Dense 가중치 복원 (서버 로드용)
 * saveWeightsToLocal()        - Dense 가중치를 IndexedDB에 저장
 * loadWeightsFromLocal()      - IndexedDB에서 Dense 가중치 복원 (없으면 false 반환)
 * clearWeightsFromLocal()     - IndexedDB 가중치 삭제
 */

import * as tf from "@tensorflow/tfjs";

type Sample = { xs: tf.Tensor4D; label: number; imageUrl: string; dbId?: number };
type DBSample = { id?: number; label: number; processedPixels: number[]; imageUrl: string };

let model: tf.LayersModel | null = null;
let baseDenseWeights: tf.Tensor[] = []; // base Dense 가중치 (재학습마다 리셋용)
const samples: Sample[] = [];

const DB_NAME = "mnist_db";
const DB_VERSION = 2; // v2: samples 스토어 추가
const WEIGHTS_STORE = "weights";
const SAMPLES_STORE = "samples";
const WEIGHTS_KEY = "dense_weights";

// IndexedDB 열기 (버전 업 시 samples 스토어 생성)
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(WEIGHTS_STORE)) {
        db.createObjectStore(WEIGHTS_STORE);
      }
      if (!db.objectStoreNames.contains(SAMPLES_STORE)) {
        // keyPath: 'id' + autoIncrement로 각 샘플에 고유 ID 부여
        db.createObjectStore(SAMPLES_STORE, { autoIncrement: true, keyPath: "id" });
      }
    };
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

// TF.js 모델 로드, Conv 동결, base Dense 저장, DB 샘플·가중치 복원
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

  // 기본 Dense 가중치 메모리에 보관 (재학습 전 리셋용)
  baseDenseWeights.forEach((w) => w.dispose());
  baseDenseWeights = model.layers
    .filter((l) => l.name.startsWith("dense"))
    .flatMap((l) => l.getWeights().map((w) => w.clone()));

  // 이전 세션 샘플 복원
  await loadSamplesFromDB();

  // 이전 세션 Dense 가중치 복원, 반환값으로 UI에 알림
  return await loadWeightsFromLocal();
}

// 캔버스 이미지를 모델에 넣어 숫자(0~9)와 확률 반환
export async function predict(canvas: HTMLCanvasElement): Promise<{ digit: number; confidence: number }> {
  if (!model) throw new Error("모델이 로드되지 않았습니다");

  const tensor = canvasToTensor(canvas);
  const output = model.predict(tensor) as tf.Tensor;
  const probs = await output.data();
  const digit = await output.argMax(-1).data();

  tensor.dispose();
  output.dispose();

  return { digit: digit[0], confidence: probs[digit[0]] };
}

// 샘플 수집 — 메모리 + IndexedDB에 동시 저장
export async function collectSample(canvas: HTMLCanvasElement, label: number): Promise<void> {
  const xs = canvasToTensor(canvas);
  const imageUrl = canvas.toDataURL();

  // 처리된 픽셀값(784개) 추출 후 DB 저장
  const processedPixels = Array.from(xs.dataSync());

  const db = await openDB();
  const dbId = await new Promise<number>((resolve, reject) => {
    const tx = db.transaction(SAMPLES_STORE, "readwrite");
    const req = tx.objectStore(SAMPLES_STORE).add({ label, processedPixels, imageUrl });
    req.onsuccess = () => resolve(req.result as number);
    req.onerror = () => reject(req.error);
  });

  samples.push({ xs, label, imageUrl, dbId });
}

// IndexedDB에 저장된 샘플을 메모리로 복원 (loadModel 시 호출)
async function loadSamplesFromDB(): Promise<void> {
  samples.forEach((s) => s.xs.dispose());
  samples.length = 0;

  const db = await openDB();
  const dbSamples = await new Promise<DBSample[]>((resolve, reject) => {
    const tx = db.transaction(SAMPLES_STORE, "readonly");
    const req = tx.objectStore(SAMPLES_STORE).getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

  dbSamples.forEach(({ id, label, processedPixels, imageUrl }) => {
    const xs = tf.tensor(processedPixels, [1, 28, 28, 1]) as tf.Tensor4D;
    samples.push({ xs, label, imageUrl, dbId: id });
  });
}

export function getSampleCount(): number {
  return samples.length;
}

// 샘플 미리보기 목록 반환 (모달에서 썸네일 표시용)
export function getSamplePreviews(): { index: number; label: number; imageUrl: string }[] {
  return samples.map((s, i) => ({ index: i, label: s.label, imageUrl: s.imageUrl }));
}

// 선택한 인덱스의 샘플을 메모리 + DB에서 삭제
export async function removeSamples(indices: number[]): Promise<void> {
  const toRemove = new Set(indices);
  const db = await openDB();

  const dbIds = samples
    .filter((_, i) => toRemove.has(i))
    .map((s) => s.dbId)
    .filter((id): id is number => id !== undefined);

  await Promise.all(
    dbIds.map(
      (id) =>
        new Promise<void>((resolve, reject) => {
          const tx = db.transaction(SAMPLES_STORE, "readwrite");
          tx.objectStore(SAMPLES_STORE).delete(id);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        }),
    ),
  );

  const removed = samples.filter((_, i) => toRemove.has(i));
  removed.forEach((s) => s.xs.dispose());
  samples.splice(0, samples.length, ...samples.filter((_, i) => !toRemove.has(i)));
}

// 전체 샘플 삭제 — 메모리 + DB
export async function clearSavedSamples(): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(SAMPLES_STORE, "readwrite");
    tx.objectStore(SAMPLES_STORE).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  samples.forEach((s) => s.xs.dispose());
  samples.length = 0;
}

// 글씨 영역의 무게중심을 28x28 중앙으로 이동
function centerTensor(t: tf.Tensor3D): tf.Tensor3D {
  return tf.tidy(() => {
    const img = t.squeeze([2]) as tf.Tensor2D; // (28,28)
    const indices = tf.range(0, 28);
    const total = img.sum();

    // 행/열 방향 픽셀 합으로 무게중심 계산
    const rowCenter = img.sum(1).mul(indices).sum().div(total).arraySync() as number;
    const colCenter = img.sum(0).mul(indices).sum().div(total).arraySync() as number;

    const dy = Math.round(14 - rowCenter);
    const dx = Math.round(14 - colCenter);

    const rowTop    = Math.max(0, dy);
    const rowBottom = Math.max(0, -dy);
    const colLeft   = Math.max(0, dx);
    const colRight  = Math.max(0, -dx);

    return t
      .pad([[rowTop, rowBottom], [colLeft, colRight], [0, 0]])
      .slice([rowBottom, colRight, 0], [28, 28, 1]) as tf.Tensor3D;
  });
}

// 텐서 1장 → 원본 포함 17장으로 증강 (이동 + 노이즈 + 중앙정렬 + 회전 + 크기 + 선두께)
function augment(tensor: tf.Tensor4D): tf.Tensor4D[] {
  return tf.tidy(() => {
    const base = tensor.squeeze([0]) as tf.Tensor3D; // (28,28,1)
    const D = 3; // 이동 픽셀 수
    const ANGLE = Math.PI * 15 / 180; // 15도

    // 8방향 이동
    const shiftLeft      = base.pad([[0,0],[0,D],[0,0]]).slice([0,D,0],[28,28,1]) as tf.Tensor3D;
    const shiftRight     = base.pad([[0,0],[D,0],[0,0]]).slice([0,0,0],[28,28,1]) as tf.Tensor3D;
    const shiftUp        = base.pad([[0,D],[0,0],[0,0]]).slice([D,0,0],[28,28,1]) as tf.Tensor3D;
    const shiftDown      = base.pad([[D,0],[0,0],[0,0]]).slice([0,0,0],[28,28,1]) as tf.Tensor3D;
    const shiftUpLeft    = base.pad([[0,D],[0,D],[0,0]]).slice([D,D,0],[28,28,1]) as tf.Tensor3D;
    const shiftUpRight   = base.pad([[0,D],[D,0],[0,0]]).slice([D,0,0],[28,28,1]) as tf.Tensor3D;
    const shiftDownLeft  = base.pad([[D,0],[0,D],[0,0]]).slice([0,D,0],[28,28,1]) as tf.Tensor3D;
    const shiftDownRight = base.pad([[D,0],[D,0],[0,0]]).slice([0,0,0],[28,28,1]) as tf.Tensor3D;

    const noise          = base.add(tf.randomNormal([28,28,1], 0, 0.05)).clipByValue(0, 1) as tf.Tensor3D;
    const centered       = centerTensor(base);

    // 회전 ±15도 (rotateWithOffset는 4D 텐서 필요)
    const base4d = base.expandDims(0) as tf.Tensor4D;
    const rotateLeft  = tf.image.rotateWithOffset(base4d, ANGLE).squeeze([0]) as tf.Tensor3D;
    const rotateRight = tf.image.rotateWithOffset(base4d, -ANGLE).squeeze([0]) as tf.Tensor3D;

    // 축소 0.9배: 25x25로 리사이즈 후 28x28로 패딩
    const zoomOut = tf.image
      .resizeBilinear(base4d, [25, 25])
      .pad([[0,0],[1,2],[1,2],[0,0]])
      .squeeze([0]) as tf.Tensor3D;

    // 확대 1.1배: 31x31로 리사이즈 후 중앙 28x28 crop
    const zoomIn = tf.image
      .resizeBilinear(base4d, [31, 31])
      .slice([0, 1, 1, 0], [1, 28, 28, 1])
      .squeeze([0]) as tf.Tensor3D;

    // 선 두께 조절 (maxPool 3x3)
    // 두껍게: white 픽셀 확장 (dilation)
    const thicker = tf.maxPool(base4d, [3, 3], 1, 'same').squeeze([0]) as tf.Tensor3D;
    // 얇게: 색 반전 → 확장 → 다시 반전 (erosion)
    const thinner = tf
      .maxPool(base4d.mul(-1).add(1) as tf.Tensor4D, [3, 3], 1, 'same')
      .mul(-1).add(1)
      .squeeze([0]) as tf.Tensor3D;

    return [
      base,
      shiftLeft, shiftRight, shiftUp, shiftDown,
      shiftUpLeft, shiftUpRight, shiftDownLeft, shiftDownRight,
      noise, centered,
      rotateLeft, rotateRight,
      zoomOut, zoomIn,
      thicker, thinner,
    ].map((t) => t.expandDims(0) as tf.Tensor4D);
  });
}

// base Dense로 리셋 후 전체 누적 샘플로 재학습 (Catastrophic Forgetting 방지)
export async function trainDenseHead(
  onProgress: (epoch: number, loss: number, acc: number) => void,
): Promise<void> {
  if (!model) throw new Error("모델이 로드되지 않았습니다");
  if (samples.length === 0) throw new Error("학습 샘플이 없습니다");

  // Dense를 기본 가중치로 리셋
  let weightIdx = 0;
  model.layers.forEach((layer) => {
    if (layer.name.startsWith("dense")) {
      const existing = layer.getWeights();
      layer.setWeights(existing.map(() => baseDenseWeights[weightIdx++].clone()));
    }
  });

  model.compile({
    optimizer: tf.train.adam(0.001),
    loss: "categoricalCrossentropy",
    metrics: ["accuracy"],
  });

  // 전체 누적 샘플 증강
  const augmentedXs: tf.Tensor4D[] = [];
  const augmentedLabels: number[] = [];

  samples.forEach(({ xs, label }) => {
    const variants = augment(xs);
    augmentedXs.push(...variants);
    augmentedLabels.push(...Array(variants.length).fill(label));
  });

  const xs = tf.concat(augmentedXs, 0);
  const ys = tf.oneHot(augmentedLabels, 10).toFloat();

  augmentedXs.forEach((t) => t.dispose());

  await model.fit(xs, ys, {
    epochs: 15,
    batchSize: 16,
    callbacks: {
      onEpochEnd: async (epoch, logs) => {
        onProgress(epoch + 1, logs?.loss ?? 0, logs?.acc ?? 0);
      },
    },
  });

  xs.dispose();
  ys.dispose();

  // 학습 완료 후 Dense 가중치 저장 (샘플은 유지 — 다음 학습에서 누적 사용)
  await saveWeightsToLocal();
}

// 공통 테스트셋(1,000장)으로 현재 모델 정확도 평가
export async function evaluateAccuracy(): Promise<number> {
  if (!model) throw new Error("모델이 로드되지 않았습니다");

  const res = await fetch("/models/mnist-model/test_data.json");
  const { xs, ys } = (await res.json()) as { xs: number[][]; ys: number[] };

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
    const tx = db.transaction(WEIGHTS_STORE, "readwrite");
    tx.objectStore(WEIGHTS_STORE).put(weights, WEIGHTS_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// IndexedDB에서 Dense 가중치 복원, 저장된 값이 없으면 false 반환
export async function loadWeightsFromLocal(): Promise<boolean> {
  const db = await openDB();
  const weights = await new Promise<Record<string, number[]> | undefined>((resolve, reject) => {
    const tx = db.transaction(WEIGHTS_STORE, "readonly");
    const req = tx.objectStore(WEIGHTS_STORE).get(WEIGHTS_KEY);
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
    const tx = db.transaction(WEIGHTS_STORE, "readwrite");
    tx.objectStore(WEIGHTS_STORE).delete(WEIGHTS_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
