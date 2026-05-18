/**
 * MNIST data augmentation: 30 variants per sample, including the original.
 *
 * The set intentionally keeps low-cost, high-signal transforms and matches
 * the 30x training copy shown in the UI.
 *
 * Variants:
 *   - original x1
 *   - 8-direction shift at distances 2 and 3 = 16
 *   - rotations at +/-5, +/-10, +/-15 degrees = 6
 *   - zoom/crop at 24, 26, 30, 32 = 4
 *   - dilation and erosion = 2
 *   - center alignment = 1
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

// 텐서 1장 -> 30장 증강 (원본 포함)
function augmentTensor(tensor: tf.Tensor4D): tf.Tensor4D[] {
  return tf.tidy(() => {
    const base = tensor.squeeze([0]) as tf.Tensor3D;
    const variants: tf.Tensor3D[] = [base];

    // 8방향 이동 x 거리 2종 (D=2, 3) = 16개
    for (const distance of [2, 3]) {
      for (const [signX, signY] of SHIFT_DIRECTIONS) {
        variants.push(makeShift(base, signX * distance, signY * distance));
      }
    }

    // 회전 +/-5, +/-10, +/-15도 = 6개
    for (const deg of [-15, -10, -5, 5, 10, 15]) {
      variants.push(makeRotate(base, deg));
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

    return variants.map((t) => t.expandDims(0) as tf.Tensor4D);
  });
}

/** 원본 1장당 30장 (원본 + 29종 변형)으로 증강 */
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

