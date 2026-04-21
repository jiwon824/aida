const tf = window.tf;
const mobilenet = window.mobilenet;

let mobileNet = null;
let classifier = null;

const featureVectors = [];
const labels = [];

function ensureDeps() {
  if (!tf || !mobilenet) {
    throw new Error('TensorFlow.js or MobileNet is not loaded.');
  }
}

function ensureReady() {
  if (!mobileNet) {
    throw new Error('Model is not initialized. Call initModel() first.');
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

  throw new Error('Unsupported input type. Use File or HTMLImageElement.');
}

function preprocessImage(imgEl) {
  return tf.tidy(() => {
    const pixels = tf.browser.fromPixels(imgEl);
    const resized = tf.image.resizeBilinear(pixels, [224, 224]);
    const normalized = resized.toFloat().div(127.5).sub(1);
    return normalized.expandDims(0);
  });
}

function extractFeatureVector(imgEl) {
  ensureReady();
  return tf.tidy(() => {
    const input = preprocessImage(imgEl);
    const embedding = mobileNet.infer(input, true);
    return Array.from(embedding.flatten().dataSync());
  });
}

function buildClassifier(inputDim) {
  const model = tf.sequential();
  model.add(tf.layers.dense({ inputShape: [inputDim], units: 128, activation: 'relu' }));
  model.add(tf.layers.dropout({ rate: 0.3 }));
  model.add(tf.layers.dense({ units: 2, activation: 'softmax' }));
  model.compile({
    optimizer: tf.train.adam(0.001),
    loss: 'categoricalCrossentropy',
    metrics: ['accuracy'],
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

export async function addLabeledSample(input, label) {
  ensureReady();
  if (label !== 0 && label !== 1) {
    throw new Error('label must be 0(cat) or 1(dog)');
  }

  const img = await loadImageFromInput(input);
  const vector = extractFeatureVector(img);
  featureVectors.push(vector);
  labels.push(label);

  return { ok: true, ...getStats() };
}

export async function trainClassifier(options) {
  ensureReady();
  const stats = getStats();
  if (!stats.isTrainable) {
    throw new Error('Need at least one cat and one dog sample.');
  }

  const epochs = options?.epochs ?? 30;
  const onEpoch = options?.onEpoch;

  const inputDim = featureVectors[0].length;
  if (classifier) classifier.dispose();
  classifier = buildClassifier(inputDim);

  const xs = tf.tensor2d(featureVectors, [featureVectors.length, inputDim]);
  const ysIdx = tf.tensor1d(labels, 'int32');
  const ys = tf.oneHot(ysIdx, 2);

  let finalAcc = 0;

  await classifier.fit(xs, ys, {
    epochs,
    batchSize: Math.min(16, featureVectors.length),
    shuffle: true,
    validationSplit: featureVectors.length >= 10 ? 0.2 : 0,
    callbacks: {
      onEpochEnd: async (epoch, logs) => {
        const acc = logs.acc ?? logs.accuracy ?? 0;
        const valAcc = logs.val_acc ?? logs.val_accuracy ?? null;
        finalAcc = acc;
        if (typeof onEpoch === 'function') {
          onEpoch({ epoch: epoch + 1, totalEpochs: epochs, acc, valAcc });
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

export async function predict(input) {
  ensureReady();
  if (!classifier) {
    throw new Error('Classifier is not trained yet.');
  }

  const img = await loadImageFromInput(input);
  const feature = extractFeatureVector(img);

  const inputTensor = tf.tensor2d([feature]);
  const output = classifier.predict(inputTensor);
  const probs = Array.from(await output.data());

  inputTensor.dispose();
  output.dispose();

  const catProb = probs[0];
  const dogProb = probs[1];
  const label = dogProb > catProb ? 'dog' : 'cat';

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
