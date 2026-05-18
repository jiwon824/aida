/**
 * MNIST 데이터 증강 — 1장당 51종 변형 (원본 포함)
 *
 * 적은 원본 (숫자별 3장 × 10 = 30장) 환경에서 학습 다양성을 확보하기 위해
 * 변형 수를 17 → 51로 확장.
 *
 * 종류:
 *   - 원본 ×1
 *   - 8방향 이동 ×3거리 (D=2, 3, 4) ×8 = 24
 *   - 회전 ±5°, ±10°, ±15°, ±20° ×8
 *   - 노이즈 σ=0.03, 0.05, 0.08 ×3
 *   - 확대·축소 (24, 26, 30, 32) ×4
 *   - 선 두께 (dilation·erosion) ×2
 *   - 중앙정렬 (글씨 무게중심을 28×28 중앙으로 이동) ×1
 *   - 회전 + 이동 조합 (±10°, ±15° × shift 가로/세로) ×8
 *
 * Conv 동결 + Dense Head 학습 구조에서, 같은 사람의 적은 원본도 17→51 변형으로
 * 학습 데이터 다양성을 다소 보충 (다만 원본 다양성을 완전히 대체하진 못함).
 */

import * as tf from "@tensorflow/tfjs";

import type { MnistSample } from "@/features/mnist/types";

type AugmentSamplesAsyncOptions = {
  onProgress?: (progress: number) => void;
};

function yieldToBrowser() {
  return new Promise<void>((resolve) => {
    if (typeof window === "undefined") {
      setTimeout(resolve, 0);
      return;
    }

    window.setTimeout(resolve, 0);
  });
}

// MnistSample.imageData(Float32Array 784) → (1, 28, 28, 1) 텐서
function sampleToTensor(sample: MnistSample): tf.Tensor4D {
  return tf.tensor(sample.imageData, [1, 28, 28, 1]);
}

// dx > 0 = 오른쪽, dy > 0 = 아래로 이동
function makeShift(t: tf.Tensor3D, dx: number, dy: number): tf.Tensor3D {
  const padLeft = Math.max(0, dx);
  const padRight = Math.max(0, -dx);
  const padTop = Math.max(0, dy);
  const padBottom = Math.max(0, -dy);
  return t
    .pad([
      [padTop, padBottom],
      [padLeft, padRight],
      [0, 0],
    ])
    .slice([padBottom, padRight, 0], [28, 28, 1]) as tf.Tensor3D;
}

function makeRotate(t: tf.Tensor3D, deg: number): tf.Tensor3D {
  const rad = (deg * Math.PI) / 180;
  const t4d = t.expandDims(0) as tf.Tensor4D;
  return tf.image.rotateWithOffset(t4d, rad).squeeze([0]) as tf.Tensor3D;
}

// size < 28 → 축소 후 패딩, size > 28 → 확대 후 중앙 crop
function makeZoom(t: tf.Tensor3D, size: number): tf.Tensor3D {
  if (size === 28) return t.clone();
  const t4d = t.expandDims(0) as tf.Tensor4D;
  if (size < 28) {
    const total = 28 - size;
    const pre = Math.floor(total / 2);
    const post = total - pre;
    return tf.image
      .resizeBilinear(t4d, [size, size])
      .pad([
        [0, 0],
        [pre, post],
        [pre, post],
        [0, 0],
      ])
      .squeeze([0]) as tf.Tensor3D;
  }
  const offset = Math.floor((size - 28) / 2);
  return tf.image
    .resizeBilinear(t4d, [size, size])
    .slice([0, offset, offset, 0], [1, 28, 28, 1])
    .squeeze([0]) as tf.Tensor3D;
}

function makeNoise(t: tf.Tensor3D, sigma: number): tf.Tensor3D {
  return t
    .add(tf.randomNormal([28, 28, 1], 0, sigma))
    .clipByValue(0, 1) as tf.Tensor3D;
}

// 글씨 영역의 무게중심을 28×28 중앙(14,14)으로 이동
function centerTensor(t: tf.Tensor3D): tf.Tensor3D {
  return tf.tidy(() => {
    const img = t.squeeze([2]) as tf.Tensor2D;
    const indices = tf.range(0, 28);
    const total = img.sum();

    const rowCenter = img
      .sum(1)
      .mul(indices)
      .sum()
      .div(total)
      .arraySync() as number;
    const colCenter = img
      .sum(0)
      .mul(indices)
      .sum()
      .div(total)
      .arraySync() as number;

    const dy = Math.round(14 - rowCenter);
    const dx = Math.round(14 - colCenter);

    return makeShift(t, dx, dy);
  });
}

const SHIFT_DIRECTIONS: Array<[number, number]> = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
];

// 텐서 1장 → 51장 증강 (원본 포함)
function augmentTensor(tensor: tf.Tensor4D): tf.Tensor4D[] {
  return tf.tidy(() => {
    const base = tensor.squeeze([0]) as tf.Tensor3D;
    const variants: tf.Tensor3D[] = [base];

    // 8방향 이동 × 거리 3종 (D=2, 3, 4) → 24개
    for (const distance of [2, 3, 4]) {
      for (const [signX, signY] of SHIFT_DIRECTIONS) {
        variants.push(makeShift(base, signX * distance, signY * distance));
      }
    }

    // 회전 ±5°, ±10°, ±15°, ±20° → 8개
    for (const deg of [-20, -15, -10, -5, 5, 10, 15, 20]) {
      variants.push(makeRotate(base, deg));
    }

    // 노이즈 강도 3종 → 3개
    for (const sigma of [0.03, 0.05, 0.08]) {
      variants.push(makeNoise(base, sigma));
    }

    // 줌 4종 → 4개
    for (const size of [24, 26, 30, 32]) {
      variants.push(makeZoom(base, size));
    }

    // 선 두께 (dilation / erosion) → 2개
    const base4d = base.expandDims(0) as tf.Tensor4D;
    const thicker = tf
      .maxPool(base4d, [3, 3], 1, "same")
      .squeeze([0]) as tf.Tensor3D;
    const thinner = tf
      .maxPool(base4d.mul(-1).add(1) as tf.Tensor4D, [3, 3], 1, "same")
      .mul(-1)
      .add(1)
      .squeeze([0]) as tf.Tensor3D;
    variants.push(thicker, thinner);

    // 중앙정렬 → 1개
    variants.push(centerTensor(base));

    // 회전 + 이동 조합 (±10°, ±15° × shift 2px 가로/세로) → 8개
    for (const deg of [-15, -10, 10, 15]) {
      const rotated = makeRotate(base, deg);
      variants.push(makeShift(rotated, 2, 0));
      variants.push(makeShift(rotated, 0, 2));
    }

    return variants.map((t) => t.expandDims(0) as tf.Tensor4D);
  });
}

/** 원본 1장당 51장 (원본 + 50종 변형)으로 증강 */
export function augmentSamples(samples: MnistSample[]): MnistSample[] {
  const result: MnistSample[] = [];

  for (const sample of samples) {
    const inputTensor = sampleToTensor(sample);
    const variants = augmentTensor(inputTensor);

    for (const variant of variants) {
      const data = new Float32Array(variant.dataSync());
      result.push({
        imageData: data,
        label: sample.label,
        collectedAt: sample.collectedAt,
      });
      variant.dispose();
    }

    inputTensor.dispose();
  }

  return result;
}

export async function augmentSamplesAsync(
  samples: MnistSample[],
  options: AugmentSamplesAsyncOptions = {},
): Promise<MnistSample[]> {
  const result: MnistSample[] = [];

  for (let sampleIndex = 0; sampleIndex < samples.length; sampleIndex += 1) {
    const sample = samples[sampleIndex];
    const inputTensor = sampleToTensor(sample);
    const variants = augmentTensor(inputTensor);

    for (const variant of variants) {
      const data = new Float32Array(variant.dataSync());
      result.push({
        imageData: data,
        label: sample.label,
        collectedAt: sample.collectedAt,
      });
      variant.dispose();
    }

    inputTensor.dispose();
    options.onProgress?.((sampleIndex + 1) / samples.length);
    await yieldToBrowser();
  }

  return result;
}
