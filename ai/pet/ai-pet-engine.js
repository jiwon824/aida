const tf = window.tf;
const mobilenet = window.mobilenet;

let mobileNet = null;
let classifier = null;

const featureVectors = [];
const labels = [];

function ensureDeps() {
  if (!tf || !mobilenet) {
    throw new Error("TensorFlow.js or MobileNet is not loaded.");
  }
}

function ensureReady() {
  if (!mobileNet) {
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

function extractFeatureVector(
  imgEl,
  { flipH = false, rotateDeg = 0, featureProfile } = {},
) {
  ensureReady();
  const profile = normalizeFeatureProfile(featureProfile);
  return tf.tidy(() => {
    let input = preprocessImage(imgEl);
    if (flipH) {
      input = tf.image.flipLeftRight(input);
    }
    if (rotateDeg !== 0) {
      const radians = (rotateDeg * Math.PI) / 180;
      input = tf.image.rotateWithOffset(input, radians, 0, 0);
    }
    const embedding = mobileNet.infer(input, true).flatten();
    const selectedIndices = buildSelectedIndices(embedding.shape[0]);
    const reduced = tf.gather(embedding, selectedIndices);
    const meanRGB = input.mean([0, 1, 2]);
    const colorBias = tf.tile(meanRGB, [5]); // amplify color signal
    const weightedReduced = reduced.mul(profile.embeddingWeight);
    const weightedColorBias = colorBias.mul(profile.colorWeight);
    const feature = tf.concat([weightedReduced, weightedColorBias], 0);
    return Array.from(feature.dataSync());
  });
}

function buildClassifier(
  inputDim,
  { dropout = 0.3, learningRate = 0.0005 } = {},
) {
  const model = tf.sequential();
  model.add(
    tf.layers.dense({ inputShape: [inputDim], units: 64, activation: "relu" }),
  );
  if (dropout > 0) {
    model.add(tf.layers.dropout({ rate: dropout }));
  }
  model.add(tf.layers.dense({ units: 2, activation: "softmax" }));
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
  mobileNet = await mobilenet.load();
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
  const vector = extractFeatureVector(img, { featureProfile });
  console.log("Training RGB Feature:", vector, "Label:", label); // Debug: training features

  const pushLabeledVector = (candidate) => {
    for (let i = 0; i < weight; i++) {
      featureVectors.push(candidate);
      labels.push(label);
    }
  };

  pushLabeledVector(vector);

  if (augment) {
    const flipped = extractFeatureVector(img, { flipH: true, featureProfile });
    console.log("Training Flipped RGB Feature:", flipped, "Label:", label); // Debug: flipped features
    pushLabeledVector(flipped);

    const rotated = extractFeatureVector(img, {
      rotateDeg: 90,
      featureProfile,
    });
    console.log("Training Rotated RGB Feature:", rotated, "Label:", label); // Debug: rotated features
    pushLabeledVector(rotated);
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

  const inputDim = featureVectors[0].length;
  if (classifier) classifier.dispose();
  classifier = buildClassifier(inputDim, { dropout, learningRate });

  const xs = tf.tensor2d(featureVectors, [featureVectors.length, inputDim]);
  const ysIdx = tf.tensor1d(labels, "int32");
  const ys = tf.oneHot(ysIdx, 2);

  let finalAcc = 0;

  await classifier.fit(xs, ys, {
    epochs,
    batchSize: Math.min(16, featureVectors.length),
    shuffle: true,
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
  const feature = extractFeatureVector(img, { featureProfile });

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
