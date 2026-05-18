/**
 * MNIST Dense Head 재학습 유틸
 *
 * AI팀 mnistEngine.ts 참고.
 * Conv 레이어는 동결하고 Dense Head만 사용자 데이터로 재학습한다.
 *
 * 학습 데이터: 사용자 80% (stratified)
 * 평가: 사용자 20% held-out (valAccuracy) + MNIST 공식 1,000장 (testAccuracy)
 * 통합 점수: 두 정확도의 조화 평균 (F1 스타일)
 */

import * as tf from "@tensorflow/tfjs";

import {
  fetchMnistPersonalWeights,
  saveMnistPersonalWeights,
} from "@/api/mnist";
import { MNIST_TRAIN_EPOCHS } from "@/features/mnist/constants";
import type { MnistSample, MnistTrainSummary } from "@/features/mnist/types";

import { augmentSamplesAsync } from "./mnistAugmentation";
import {
  evaluateMnistTestAccuracy,
  getMnistDenseWeights,
  loadMnistModel,
  resetMnistDenseWeights,
  setMnistDenseWeights,
  type MnistDenseWeights,
} from "./mnistModel";

type TrainProgressCallback = (
  epoch: number,
  loss: number,
  accuracy: number,
) => void;

type TrainPrepareProgressCallback = (progress: number) => void;

export type TrainDenseHeadOptions = {
  onProgress?: TrainProgressCallback;
  onPrepareProgress?: TrainPrepareProgressCallback;
  /**
   * MNIST 공식 학습셋 2,000장을 학습 데이터에 합칠지 여부.
   * - /story/mnist (스토리 흐름): true (기본값) — 일반화 성능 보강용
   * - /mnist (단독 학습 페이지): false — 사용자가 모은 데이터만으로 학습
   */
  includeExternalSamples?: boolean;
  /**
   * 학습 결과(개인 가중치 + bestAccuracy)를 백엔드에 저장할지 여부.
   * - /mnist (단독 학습 페이지): true (기본값) — 사용자의 진짜 학습 기록으로 남김
   * - /story/mnist (스토리 흐름): false — 외부 2,000장이 포함되어 정확도가 부풀려지므로
   *   "최고 정확도"에 산정되지 않도록 세션 한정으로만 적용
   */
  persistPersonalWeights?: boolean;
};

// 세션 동안 한 번만 fetch하도록 캐시
let cachedMnistTrainSamples: MnistSample[] | null = null;

/**
 * MNIST 공식 학습셋에서 미리 추출한 2,000장(숫자별 200장)을 로드한다.
 * 튜토리얼 학습 시 사용자 데이터와 합쳐 일반화 성능을 보강한다.
 * 파일 로드 실패 시 빈 배열을 반환해 사용자 데이터만으로 학습이 계속 동작하도록 한다.
 */
async function loadMnistTrainingSamples(): Promise<MnistSample[]> {
  if (cachedMnistTrainSamples) return cachedMnistTrainSamples;

  try {
    const response = await fetch("/models/mnist-model/train_data_2k.json");
    if (!response.ok) {
      console.warn(
        "MNIST 학습셋 로드 실패: HTTP " + response.status + ". 사용자 데이터만 학습합니다.",
      );
      return [];
    }
    const { xs, ys } = (await response.json()) as {
      xs: number[][];
      ys: number[];
    };
    const now = Date.now();
    cachedMnistTrainSamples = xs.map((row, i) => ({
      imageData: Float32Array.from(row, (v) => v / 255),
      label: ys[i],
      collectedAt: now,
    }));
    return cachedMnistTrainSamples;
  } catch (error) {
    console.warn("MNIST 학습셋 로드 실패:", error);
    return [];
  }
}

function shouldSavePersonalWeights(
  currentAccuracy: number | null,
  previousBestAccuracy: number | null,
) {
  if (currentAccuracy === null) {
    return previousBestAccuracy === null;
  }

  return (
    previousBestAccuracy === null || currentAccuracy > previousBestAccuracy
  );
}

/** 모든 수집 샘플을 학습에 사용 (test 호환용 export 유지) */
export function getMnistTrainingSamples(samples: MnistSample[]) {
  return samples;
}

/** digit별 80:20으로 stratified 분할. 각 숫자 1장 미만이면 train에 우선 배정 */
export function stratifiedSplit(samples: MnistSample[]): {
  trainSamples: MnistSample[];
  valSamples: MnistSample[];
} {
  const trainSamples: MnistSample[] = [];
  const valSamples: MnistSample[] = [];

  for (let digit = 0; digit < 10; digit += 1) {
    const digitSamples = samples.filter((s) => s.label === digit);
    const splitIdx = Math.max(1, Math.floor(digitSamples.length * 0.8));
    trainSamples.push(...digitSamples.slice(0, splitIdx));
    valSamples.push(...digitSamples.slice(splitIdx));
  }

  return { trainSamples, valSamples };
}

/** F1 스타일 조화 평균. 한쪽이라도 null/0이면 null */
function harmonicMean(a: number | null, b: number | null): number | null {
  if (a === null || b === null) return null;
  if (a <= 0 || b <= 0) return null;
  return (2 * a * b) / (a + b);
}

function samplesToTensors(samples: MnistSample[]): {
  xs: tf.Tensor4D;
  ys: tf.Tensor2D;
} {
  const xsData = new Float32Array(samples.length * 28 * 28);
  const labels: number[] = [];

  for (let i = 0; i < samples.length; i++) {
    const sample = samples[i];
    xsData.set(sample.imageData, i * 28 * 28);
    labels.push(sample.label);
  }

  return {
    xs: tf.tensor4d(xsData, [samples.length, 28, 28, 1]),
    ys: tf.oneHot(labels, 10).toFloat() as tf.Tensor2D,
  };
}

/**
 * 모델의 Conv/MaxPooling 레이어를 동결하고 Dense만 학습 가능하게 설정한 뒤,
 * 수집된 샘플로 Dense Head를 재학습한다.
 */
export async function trainDenseHead(
  samples: MnistSample[],
  options: TrainDenseHeadOptions | TrainProgressCallback = {},
): Promise<MnistTrainSummary> {
  // 기존 호출부 호환: 두 번째 인자가 함수면 onProgress로 받는다.
  const normalizedOptions: TrainDenseHeadOptions =
    typeof options === "function" ? { onProgress: options } : options;
  const {
    onProgress,
    onPrepareProgress,
    includeExternalSamples = true,
    persistPersonalWeights = true,
  } = normalizedOptions;

  if (samples.length === 0) {
    throw new Error("학습 샘플이 없습니다");
  }

  const model = await loadMnistModel();
  resetMnistDenseWeights(model);

  // Conv/MaxPooling 동결, Dense만 학습
  for (const layer of model.layers) {
    if (layer.name.startsWith("conv") || layer.name.startsWith("max_pooling")) {
      layer.trainable = false;
    } else {
      layer.trainable = true;
    }
  }

  // 태블릿 호환을 고려해 batchSize 32 로 키우면서 LR 도 sqrt(2)≈1.5x 비례로 약간 상향.
  model.compile({
    optimizer: tf.train.adam(0.00075),
    loss: "categoricalCrossentropy",
    metrics: ["accuracy"],
  });

  const { trainSamples, valSamples } = stratifiedSplit(samples);
  const augmented = await augmentSamplesAsync(trainSamples, {
    onProgress: onPrepareProgress,
  });
  onPrepareProgress?.(1);

  // /story/mnist: 사용자 증강 + MNIST 공식 학습셋 2,000장
  // /mnist:      사용자 증강만 사용 (외부 데이터 없음)
  const externalSamples = includeExternalSamples
    ? await loadMnistTrainingSamples()
    : [];
  const combined = externalSamples.length > 0
    ? [...augmented, ...externalSamples]
    : augmented;

  console.log("[MNIST 학습 데이터 구성]", {
    userOriginal: trainSamples.length,
    userAugmented: augmented.length,
    mnistExternal: externalSamples.length,
    totalForTraining: combined.length,
    includeExternalSamples,
  });

  const { xs, ys } = samplesToTensors(combined);

  let finalLoss = 0;
  let finalAccuracy = 0;

  // Early stopping: loss 가 2 epoch 연속 더 좋아지지 않으면 학습 조기 종료.
  // - 태블릿에서 발열·배터리 절약 + 과잉 학습 방지
  // - MIN_EPOCHS 이전에는 발동 안 함 (초반 변동에 과민하게 반응 X)
  const EARLY_STOP_PATIENCE = 2;
  const EARLY_STOP_MIN_EPOCHS = 4;
  let bestEpochLoss = Infinity;
  let patienceCounter = 0;

  try {
    await model.fit(xs, ys, {
      epochs: MNIST_TRAIN_EPOCHS,
      batchSize: 32,
      callbacks: {
        onEpochEnd: async (epoch, logs) => {
          const loss = logs?.loss ?? 0;
          const accuracy = logs?.acc ?? 0;
          finalLoss = loss;
          finalAccuracy = accuracy;
          onProgress?.(epoch + 1, loss, accuracy);

          if (epoch + 1 >= EARLY_STOP_MIN_EPOCHS) {
            if (loss < bestEpochLoss) {
              bestEpochLoss = loss;
              patienceCounter = 0;
            } else if (++patienceCounter >= EARLY_STOP_PATIENCE) {
              model.stopTraining = true;
            }
          }
        },
      },
    });
  } finally {
    xs.dispose();
    ys.dispose();
  }

  // 사용자 80:20 held-out으로 "내 글씨 정확도" 측정
  let valAccuracy = 0;
  if (valSamples.length > 0) {
    const { xs: valXs, ys: valYs } = samplesToTensors(valSamples);
    try {
      const evalResult = model.evaluate(valXs, valYs) as tf.Tensor[];
      valAccuracy = (await evalResult[1].data())[0] ?? 0;
      evalResult.forEach((t) => t.dispose());
    } finally {
      valXs.dispose();
      valYs.dispose();
    }
  }

  // MNIST 공식 1,000장으로 일반화 정확도 측정
  let testAccuracy: number | null = null;
  try {
    testAccuracy = await evaluateMnistTestAccuracy(model);
  } catch {
    testAccuracy = null;
  }

  // 150장 미만이면 val 표본이 너무 작아 조화 평균이 불안정 → MNIST 점수만 사용
  // 150장 이상이면 사용자 80:20 + MNIST의 조화 평균 사용
  const HARMONIC_MIN_SAMPLES = 150;
  const accuracy =
    samples.length >= HARMONIC_MIN_SAMPLES
      ? harmonicMean(
          valSamples.length > 0 ? valAccuracy : null,
          testAccuracy,
        )
      : testAccuracy;

  console.log("Total:", samples.length, "harmonicMean input:", {
    valAccuracy,
    testAccuracy,
    accuracy,
  }); // ← 가드 위로

  const accuracyForSave = accuracy ?? testAccuracy ?? finalAccuracy ?? null;
  let savedAsBest = false;

  const summary = {
    sampleCount: trainSamples.length,
    epochs: MNIST_TRAIN_EPOCHS,
    finalLoss,
    finalAccuracy,
    valAccuracy,
    testAccuracy,
    accuracy,
    trainedAt: Date.now(),
  };

  if (persistPersonalWeights) {
    try {
      const existingPersonalWeights = await fetchMnistPersonalWeights();
      const previousBestAccuracy = existingPersonalWeights.bestAccuracy;

      if (shouldSavePersonalWeights(accuracyForSave, previousBestAccuracy)) {
        await saveMnistPersonalWeights({
          weightsJson: JSON.stringify(getMnistDenseWeights(model)),
          bestAccuracy: accuracyForSave,
        });
        savedAsBest = true;
      } else if (existingPersonalWeights.weightsJson) {
        await setMnistDenseWeights(
          JSON.parse(existingPersonalWeights.weightsJson) as MnistDenseWeights,
          model,
        );
      }
    } catch {
      // Training should remain usable when the backend is unavailable in local development.
    }
  }

  return { ...summary, savedAsBest };
}
