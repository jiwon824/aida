/**
 * MNIST 데이터 증강 — 1장당 17종 변형 (원본 포함)
 *
 * 종류:
 *   - 원본 ×1
 *   - 8방향 이동 (상하좌우 + 4대각선) ×8
 *   - 노이즈 ×1
 *   - 중앙정렬 (글씨 무게중심을 28×28 중앙으로 이동) ×1
 *   - 회전 ±15° ×2
 *   - 확대·축소 (1.1×, 0.9×) ×2
 *   - 선 두께 (dilation·erosion) ×2
 *
 * 소량 데이터로 Fine-tuning 시 과적합 방지 + 다양한 필기체·기울기·크기·두께 대응.
 */

import * as tf from "@tensorflow/tfjs";

import type { MnistSample } from "@/features/mnist/types";

// MnistSample.imageData(Float32Array 784) → (1, 28, 28, 1) 텐서
function sampleToTensor(sample: MnistSample): tf.Tensor4D {
  return tf.tensor(sample.imageData, [1, 28, 28, 1]);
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

    const rowTop = Math.max(0, dy);
    const rowBottom = Math.max(0, -dy);
    const colLeft = Math.max(0, dx);
    const colRight = Math.max(0, -dx);

    return t
      .pad([
        [rowTop, rowBottom],
        [colLeft, colRight],
        [0, 0],
      ])
      .slice([rowBottom, colRight, 0], [28, 28, 1]) as tf.Tensor3D;
  });
}

// 텐서 1장 → 17장 증강 (원본 포함)
function augmentTensor(tensor: tf.Tensor4D): tf.Tensor4D[] {
  return tf.tidy(() => {
    const base = tensor.squeeze([0]) as tf.Tensor3D;
    const D = 3;
    const ANGLE = (Math.PI * 15) / 180;

    // 8방향 이동
    const shiftLeft = base
      .pad([
        [0, 0],
        [0, D],
        [0, 0],
      ])
      .slice([0, D, 0], [28, 28, 1]) as tf.Tensor3D;
    const shiftRight = base
      .pad([
        [0, 0],
        [D, 0],
        [0, 0],
      ])
      .slice([0, 0, 0], [28, 28, 1]) as tf.Tensor3D;
    const shiftUp = base
      .pad([
        [0, D],
        [0, 0],
        [0, 0],
      ])
      .slice([D, 0, 0], [28, 28, 1]) as tf.Tensor3D;
    const shiftDown = base
      .pad([
        [D, 0],
        [0, 0],
        [0, 0],
      ])
      .slice([0, 0, 0], [28, 28, 1]) as tf.Tensor3D;
    const shiftUpLeft = base
      .pad([
        [0, D],
        [0, D],
        [0, 0],
      ])
      .slice([D, D, 0], [28, 28, 1]) as tf.Tensor3D;
    const shiftUpRight = base
      .pad([
        [0, D],
        [D, 0],
        [0, 0],
      ])
      .slice([D, 0, 0], [28, 28, 1]) as tf.Tensor3D;
    const shiftDownLeft = base
      .pad([
        [D, 0],
        [0, D],
        [0, 0],
      ])
      .slice([0, D, 0], [28, 28, 1]) as tf.Tensor3D;
    const shiftDownRight = base
      .pad([
        [D, 0],
        [D, 0],
        [0, 0],
      ])
      .slice([0, 0, 0], [28, 28, 1]) as tf.Tensor3D;

    const noise = base
      .add(tf.randomNormal([28, 28, 1], 0, 0.05))
      .clipByValue(0, 1) as tf.Tensor3D;
    const centered = centerTensor(base);

    const base4d = base.expandDims(0) as tf.Tensor4D;
    const rotateLeft = tf.image
      .rotateWithOffset(base4d, ANGLE)
      .squeeze([0]) as tf.Tensor3D;
    const rotateRight = tf.image
      .rotateWithOffset(base4d, -ANGLE)
      .squeeze([0]) as tf.Tensor3D;

    const zoomOut = tf.image
      .resizeBilinear(base4d, [25, 25])
      .pad([
        [0, 0],
        [1, 2],
        [1, 2],
        [0, 0],
      ])
      .squeeze([0]) as tf.Tensor3D;

    const zoomIn = tf.image
      .resizeBilinear(base4d, [31, 31])
      .slice([0, 1, 1, 0], [1, 28, 28, 1])
      .squeeze([0]) as tf.Tensor3D;

    const thicker = tf
      .maxPool(base4d, [3, 3], 1, "same")
      .squeeze([0]) as tf.Tensor3D;
    const thinner = tf
      .maxPool(base4d.mul(-1).add(1) as tf.Tensor4D, [3, 3], 1, "same")
      .mul(-1)
      .add(1)
      .squeeze([0]) as tf.Tensor3D;

    return [
      base,
      shiftLeft,
      shiftRight,
      shiftUp,
      shiftDown,
      shiftUpLeft,
      shiftUpRight,
      shiftDownLeft,
      shiftDownRight,
      noise,
      centered,
      rotateLeft,
      rotateRight,
      zoomOut,
      zoomIn,
      thicker,
      thinner,
    ].map((t) => t.expandDims(0) as tf.Tensor4D);
  });
}

/** 원본 1장당 17장 (원본 + 16종 변형)으로 증강 */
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
