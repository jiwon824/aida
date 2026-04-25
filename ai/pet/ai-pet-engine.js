const tf = window.tf;
const mobilenet = window.mobilenet;
const cocoSsd = window.cocoSsd;
const ENGINE_VERSION = "2026-04-25-smart-crop-v1";

console.info("[pet-ai-engine] loaded", ENGINE_VERSION);

let mobileNet = null;
let objectDetector = null;
let classifier = null;

const featureVectors = [];
const labels = [];

// Seeded PRNG (mulberry32) — enables deterministic Fisher-Yates shuffle without a global tf seed API.
function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fisherYatesShuffle(vectors, labelArr, seed) {
  const rand = mulberry32(seed);
  const v = vectors.map((row) => row.slice());
  const l = [...labelArr];
  for (let i = v.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [v[i], v[j]] = [v[j], v[i]];
    [l[i], l[j]] = [l[j], l[i]];
  }
  return { vectors: v, labels: l };
}

function ensureDeps() {
  if (!tf || !mobilenet || !cocoSsd) {
    throw new Error("TensorFlow.js, MobileNet, or COCO-SSD is not loaded.");
  }
}

function ensureReady() {
  if (!mobileNet || !objectDetector) {
    throw new Error("Model is not initialized. Call initModel() first.");
  }
}

function loadImageFromInput(input) {
  if (input instanceof HTMLImageElement) {
    return Promise.resolve(input);
  }

  if (input instanceof File) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(input);
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = (e) => {
        URL.revokeObjectURL(url);
        reject(e);
      };
      img.src = url;
    });
  }

  throw new Error("Unsupported input type. Use File or HTMLImageElement.");
}

function preprocessImage(imgEl) {
  return tf.tidy(() => {
    const pixels = tf.browser.fromPixels(imgEl);
    const resized = tf.image.resizeBilinear(pixels, [224, 224]);
    const normalized = resized.toFloat().div(127.5).sub(1);
    return normalized.expandDims(0);
  });
}

const REDUCED_DIM = 512; // Use lower-dimensional MobileNet embedding

function buildSelectedIndices(embeddingDim) {
  if (!Number.isInteger(embeddingDim) || embeddingDim <= 0) {
    throw new Error(`Invalid embedding dimension: ${embeddingDim}`);
  }
  return Array.from({ length: REDUCED_DIM }, (_, i) =>
    Math.min(embeddingDim - 1, Math.floor((i * embeddingDim) / REDUCED_DIM)),
  );
}

const DEFAULT_FEATURE_PROFILE = Object.freeze({
  embeddingWeight: 1,
  colorWeight: 1,
});

function normalizeFeatureProfile(featureProfile = {}) {
  return {
    ...DEFAULT_FEATURE_PROFILE,
    ...featureProfile,
  };
}

async function getSmartCrop(imgEl) {
  ensureReady();
  const detections = await objectDetector.detect(imgEl);

  return tf.tidy(() => {
    const input = preprocessImage(imgEl); // [1, 224, 224, 3]
    const target = detections
      .filter((det) => det.class === "cat" || det.class === "dog")
      .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))[0];

    // if (!target || !Array.isArray(target.bbox) || target.bbox.length < 4) {
    //   // Fallback: center 50%
    //   return input.slice([0, 56, 56, 0], [1, 112, 112, 3]);
    // }

    // const srcW = Math.max(1, imgEl.naturalWidth || imgEl.width || 224);
    // const srcH = Math.max(1, imgEl.naturalHeight || imgEl.height || 224);
    // const [x, y, w, h] = target.bbox;

    // const x0 = Math.max(0, Math.floor((x / srcW) * 224));
    // const y0 = Math.max(0, Math.floor((y / srcH) * 224));
    // const x1 = Math.min(224, Math.ceil(((x + w) / srcW) * 224));
    // const y1 = Math.min(224, Math.ceil(((y + h) / srcH) * 224));

    // const cropW = Math.max(1, x1 - x0);
    // const cropH = Math.max(1, y1 - y0);

    // return input.slice([0, y0, x0, 0], [1, cropH, cropW, 3]);

    // 🚀 수정할 코드
    if (!target || !Array.isArray(target.bbox) || target.bbox.length < 4) {
      // Fallback: 중앙 50%를 자른 후, 다시 224x224로 리사이즈
      const fallbackCrop = input.slice([0, 56, 56, 0], [1, 112, 112, 3]);
      return tf.image.resizeBilinear(fallbackCrop, [224, 224]);
    }

    const srcW = Math.max(1, imgEl.naturalWidth || imgEl.width || 224);
    const srcH = Math.max(1, imgEl.naturalHeight || imgEl.height || 224);
    const [x, y, w, h] = target.bbox;

    const x0 = Math.max(0, Math.floor((x / srcW) * 224));
    const y0 = Math.max(0, Math.floor((y / srcH) * 224));
    const x1 = Math.min(224, Math.ceil(((x + w) / srcW) * 224));
    const y1 = Math.min(224, Math.ceil(((y + h) / srcH) * 224));

    const cropW = Math.max(1, x1 - x0);
    const cropH = Math.max(1, y1 - y0);

    // Bounding Box만큼 자른 후, 다시 224x224로 리사이즈
    const smartCrop = input.slice([0, y0, x0, 0], [1, cropH, cropW, 3]);
    return tf.image.resizeBilinear(smartCrop, [224, 224]);
  });
}

async function extractFeatureVector(
  imgEl,
  { flipH = false, rotateDeg = 0, featureProfile } = {},
) {
  ensureReady();
  const profile = normalizeFeatureProfile(featureProfile);
  const crop = await getSmartCrop(imgEl);

  try {
    return tf.tidy(() => {
      let input = crop;
      if (flipH) {
        input = tf.image.flipLeftRight(input);
      }
      if (rotateDeg !== 0) {
        const radians = (rotateDeg * Math.PI) / 180;
        input = tf.image.rotateWithOffset(input, radians, 0, 0);
      }

      // 임베딩 추출 (형태 학습용 - 전체 Smart Box 사용)
      const embedding = mobileNet.infer(input, true).flatten();
      const selectedIndices = buildSelectedIndices(embedding.shape[0]);
      const reduced = tf.gather(embedding, selectedIndices);

      const input01 = input.add(1).div(2); // shape: [1, 224, 224, 3]
      // 색상 계산은 Smart Box의 정중앙 50%(코어)만 사용
      const colorCore = input01.slice([0, 56, 56, 0], [1, 112, 112, 3]);
      const meanRGB = colorCore.mean([0, 1, 2]);

      const luma = colorCore.mul([0.299, 0.587, 0.114]).sum(-1);
      const lumaMean = luma.mean().expandDims(0);
      const lumaVariance = (
        typeof luma.moments === "function" ? luma.moments() : tf.moments(luma)
      ).variance;
      const lumaStd = lumaVariance.sqrt().expandDims(0);
      const highLumaRatio = luma.greater(0.7).toFloat().mean().expandDims(0);
      const lowLumaRatio = luma.less(0.3).toFloat().mean().expandDims(0);

      const r = colorCore.slice([0, 0, 0, 0], [-1, -1, -1, 1]);
      const g = colorCore.slice([0, 0, 0, 1], [-1, -1, -1, 1]);
      const b = colorCore.slice([0, 0, 0, 2], [-1, -1, -1, 1]);
      const maxRGB = r.maximum(g).maximum(b);
      const minRGB = r.minimum(g).minimum(b);
      const satMean = maxRGB.sub(minRGB).div(maxRGB.add(1e-6)).mean().expandDims(0);

      const colorSignal = tf.concat(
        [
          tf.tile(meanRGB, [5]),
          lumaMean,
          lumaStd,
          tf.tile(highLumaRatio, [5]),
          tf.tile(lowLumaRatio, [5]),
          satMean,
        ],
        0,
      );

      const weightedReduced = reduced.mul(profile.embeddingWeight);
      const weightedColorSignal = colorSignal.mul(profile.colorWeight);
      const feature = tf.concat([weightedReduced, weightedColorSignal], 0);
      return Array.from(feature.dataSync());
    });
  } finally {
    crop.dispose();
  }
}

function buildClassifier(
  inputDim,
  { dropout = 0.3, learningRate = 0.0005, seed } = {},
) {
  // When seed is provided (deterministic mode), use seeded glorot so weights are
  // identical across runs. Different seeds per layer to avoid weight symmetry.
  const kernelInit1 =
    seed != null ? tf.initializers.glorotUniform({ seed }) : "glorotUniform";
  const kernelInit2 =
    seed != null
      ? tf.initializers.glorotUniform({ seed: seed + 1 })
      : "glorotUniform";
  const model = tf.sequential();
  model.add(
    tf.layers.dense({
      inputShape: [inputDim],
      units: 64,
      activation: "relu",
      kernelInitializer: kernelInit1,
      biasInitializer: tf.initializers.zeros(),
    }),
  );
  if (dropout > 0) {
    model.add(tf.layers.dropout({ rate: dropout }));
  }
  model.add(
    tf.layers.dense({
      units: 2,
      activation: "softmax",
      kernelInitializer: kernelInit2,
      biasInitializer: tf.initializers.zeros(),
    }),
  );
  model.compile({
    optimizer: tf.train.adam(learningRate),
    loss: "categoricalCrossentropy",
    metrics: ["accuracy"],
  });
  return model;
}

export function getStats() {
  const cat = labels.filter((v) => v === 0).length;
  const dog = labels.filter((v) => v === 1).length;
  return {
    total: labels.length,
    byLabel: { cat, dog },
    isTrainable: cat > 0 && dog > 0,
  };
}

export async function initModel() {
  ensureDeps();
  [mobileNet, objectDetector] = await Promise.all([
    mobilenet.load(),
    cocoSsd.load(),
  ]);
  return { ok: true };
}

export async function addLabeledSample(
  input,
  label,
  { weight = 1, augment = false, featureProfile } = {},
) {
  ensureReady();
  if (label !== 0 && label !== 1) {
    throw new Error("label must be 0(cat) or 1(dog)");
  }

  const img = await loadImageFromInput(input);
  const vector = await extractFeatureVector(img, { featureProfile });
  console.log("Training RGB Feature:", vector, "Label:", label); // Debug: training features

  const pushLabeledVector = (candidate) => {
    for (let i = 0; i < weight; i++) {
      featureVectors.push(candidate);
      labels.push(label);
    }
  };

  pushLabeledVector(vector);

  if (augment) {
    pushLabeledVector(await extractFeatureVector(img, { flipH: true, featureProfile }));
    pushLabeledVector(await extractFeatureVector(img, { rotateDeg: 15, featureProfile }));
    pushLabeledVector(await extractFeatureVector(img, { rotateDeg: -15, featureProfile }));
  }

  return { ok: true, ...getStats() };
}

export async function trainClassifier(options) {
  ensureReady();
  const stats = getStats();
  if (!stats.isTrainable) {
    throw new Error("Need at least one cat and one dog sample.");
  }

  const epochs = options?.epochs ?? 50;
  const onEpoch = options?.onEpoch;
  const dropout = options?.dropout ?? 0.3;
  const learningRate = options?.learningRate ?? 0.0005;
  const earlyStopAcc = options?.earlyStopAcc ?? null;
  const validationSplit = options?.validationSplit ?? 0;
  const seed = options?.seed ?? null;

  // Deterministic mode: seeded weight init + Fisher-Yates pre-shuffle + full batch.
  // Falls back to original random behavior when seed is omitted (preserves round2 behaviour).
  const deterministic = seed !== null;
  const { vectors: trainVectors, labels: trainLabels } = deterministic
    ? fisherYatesShuffle(featureVectors, labels, seed)
    : { vectors: featureVectors, labels };

  const inputDim = trainVectors[0].length;
  if (classifier) classifier.dispose();
  classifier = buildClassifier(inputDim, {
    dropout,
    learningRate,
    seed: deterministic ? seed : undefined,
  });

  const xs = tf.tensor2d(trainVectors, [trainVectors.length, inputDim]);
  const ysIdx = tf.tensor1d(trainLabels, "int32");
  const ys = tf.oneHot(ysIdx, 2);

  let finalAcc = 0;

  await classifier.fit(xs, ys, {
    epochs,
    batchSize: deterministic ? trainVectors.length : Math.min(16, trainVectors.length),
    shuffle: !deterministic,
    validationSplit,
    callbacks: {
      onEpochEnd: async (epoch, logs) => {
        const acc = logs.acc ?? logs.accuracy ?? 0;
        const valAcc = logs.val_acc ?? logs.val_accuracy ?? null;
        finalAcc = acc;
        if (typeof onEpoch === "function") {
          onEpoch({ epoch: epoch + 1, totalEpochs: epochs, acc, valAcc });
        }
        if (earlyStopAcc !== null && acc >= earlyStopAcc) {
          classifier.stopTraining = true;
        }
        await tf.nextFrame();
      },
    },
  });

  xs.dispose();
  ysIdx.dispose();
  ys.dispose();

  return { ok: true, epochs, finalAcc };
}

export async function predict(input, { featureProfile } = {}) {
  ensureReady();
  if (!classifier) {
    throw new Error("Classifier is not trained yet.");
  }

  const img = await loadImageFromInput(input);
  const feature = await extractFeatureVector(img, { featureProfile });

  console.log("RGB Feature:", feature); // Debug: RGB values

  const inputTensor = tf.tensor2d([feature]);
  const output = classifier.predict(inputTensor);
  const probs = Array.from(await output.data());

  inputTensor.dispose();
  output.dispose();

  const catProb = probs[0];
  const dogProb = probs[1];
  const label = dogProb > catProb ? "dog" : "cat";

  console.log(
    "Prediction:",
    label,
    "Cat Prob:",
    catProb.toFixed(3),
    "Dog Prob:",
    dogProb.toFixed(3),
  ); // Debug: prediction

  return { ok: true, label, catProb, dogProb };
}

export async function resetSession() {
  featureVectors.length = 0;
  labels.length = 0;
  if (classifier) {
    classifier.dispose();
    classifier = null;
  }
  return { ok: true, ...getStats() };
}
