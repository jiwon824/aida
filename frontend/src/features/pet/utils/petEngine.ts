import * as tf from '@tensorflow/tfjs'
import * as cocoSsd from '@tensorflow-models/coco-ssd'
import * as mobilenet from '@tensorflow-models/mobilenet'

export type PetLabelIndex = 0 | 1

export interface FeatureProfile {
  embeddingWeight: number
  colorWeight: number
}

export interface AddSampleOptions {
  weight?: number
  augment?: boolean
  useSmartCrop?: boolean
  featureProfile?: Partial<FeatureProfile>
  precomputed?: PrecomputedFeatureBundle
}

export interface TrainOptions {
  epochs?: number
  dropout?: number
  learningRate?: number
  earlyStopAcc?: number | null
  validationSplit?: number
  seed?: number | null
  onEpoch?: (event: {
    epoch: number
    totalEpochs: number
    acc: number
    valAcc: number | null
  }) => void
}

export interface PredictOptions {
  featureProfile?: Partial<FeatureProfile>
  useSmartCrop?: boolean
}

export interface PredictResult {
  ok: true
  label: 'cat' | 'dog'
  catProb: number
  dogProb: number
}

export interface ServerTrainSample {
  embedding: number[]
  label: 'CAT' | 'DOG'
  sourceImageId?: number
  displayImageId?: number
}

export interface ServerTestSample {
  embedding: number[]
  imageId?: number
  displayImageId?: number
}

export interface EngineStats {
  total: number
  byLabel: { cat: number; dog: number }
  isTrainable: boolean
}

export interface PrecomputedFeatureBundle {
  base: number[]
  flipH?: number[]
  rotateP15?: number[]
  rotateM15?: number[]
}

type SampleInput = HTMLImageElement | File

interface ExtractFeatureOptions {
  flipH?: boolean
  rotateDeg?: number
  useSmartCrop?: boolean
  featureProfile?: Partial<FeatureProfile>
}

const IMAGE_SIZE = 224
const REDUCED_DIM = 512
const TF_MEMORY_DEBUG = false

const DEFAULT_FEATURE_PROFILE: FeatureProfile = Object.freeze({
  embeddingWeight: 1,
  colorWeight: 1,
})

let mobileNetModel: mobilenet.MobileNet | null = null
let objectDetectorModel: cocoSsd.ObjectDetection | null = null
let classifier: tf.Sequential | null = null
let initPromise: Promise<void> | null = null

const featureVectors: number[][] = []
const labels: PetLabelIndex[] = []

function logMemorySnapshot(tag: string): void {
  if (!TF_MEMORY_DEBUG) return
  const memory = tf.memory()
  // Debug-only trace for tensor leak investigation.
  console.debug(
    `[petEngine][memory] ${tag}`,
    { numTensors: memory.numTensors, numBytes: memory.numBytes },
  )
}

function ensureFeatureModelReady(): void {
  if (!mobileNetModel) {
    throw new Error('Feature model is not initialized. Call initModel() first.')
  }
}

function ensureDetectorReady(): void {
  if (!objectDetectorModel) {
    throw new Error('Object detector is not initialized. Call initModel() first.')
  }
}

function normalizeFeatureProfile(
  featureProfile?: Partial<FeatureProfile>,
): FeatureProfile {
  return {
    ...DEFAULT_FEATURE_PROFILE,
    ...featureProfile,
  }
}

function createSeededRandom(seed: number): () => number {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), t | 1)
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

function fisherYatesShuffle(
  vectors: number[][],
  labelArr: PetLabelIndex[],
  seed: number,
): { vectors: number[][]; labels: PetLabelIndex[] } {
  const random = createSeededRandom(seed)
  const clonedVectors = vectors.map((row) => row.slice())
  const clonedLabels = [...labelArr]

  for (let i = clonedVectors.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[clonedVectors[i], clonedVectors[j]] = [clonedVectors[j], clonedVectors[i]]
    ;[clonedLabels[i], clonedLabels[j]] = [clonedLabels[j], clonedLabels[i]]
  }

  return { vectors: clonedVectors, labels: clonedLabels }
}

function buildSelectedIndices(embeddingDim: number): number[] {
  if (!Number.isInteger(embeddingDim) || embeddingDim <= 0) {
    throw new Error(`Invalid embedding dimension: ${embeddingDim}`)
  }

  return Array.from({ length: REDUCED_DIM }, (_, i) =>
    Math.min(embeddingDim - 1, Math.floor((i * embeddingDim) / REDUCED_DIM)),
  )
}

function preprocessImage(imgEl: HTMLImageElement): tf.Tensor4D {
  return tf.tidy(() => {
    const pixels = tf.browser.fromPixels(imgEl)
    const resized = tf.image.resizeBilinear(pixels, [IMAGE_SIZE, IMAGE_SIZE])
    const normalized = resized.toFloat().div(127.5).sub(1)
    return normalized.expandDims(0)
  })
}

async function loadImageFromInput(input: SampleInput): Promise<HTMLImageElement> {
  if (input instanceof HTMLImageElement) {
    return input
  }

  return new Promise((resolve, reject) => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    const objectUrl = URL.createObjectURL(input)
    image.onload = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(image)
    }
    image.onerror = (event) => {
      URL.revokeObjectURL(objectUrl)
      reject(event)
    }
    image.src = objectUrl
  })
}

async function getSmartCrop(imgEl: HTMLImageElement): Promise<tf.Tensor4D> {
  ensureDetectorReady()
  const detections = await objectDetectorModel!.detect(imgEl)

  return tf.tidy(() => {
    const input = preprocessImage(imgEl)
    const target = detections
      .filter((det) => det.class === 'cat' || det.class === 'dog')
      .sort((left, right) => right.score - left.score)[0]

    if (!target || !Array.isArray(target.bbox) || target.bbox.length < 4) {
      const fallbackCrop = input.slice([0, 56, 56, 0], [1, 112, 112, 3])
      return tf.image.resizeBilinear(fallbackCrop, [IMAGE_SIZE, IMAGE_SIZE])
    }

    const srcW = Math.max(1, imgEl.naturalWidth || imgEl.width || IMAGE_SIZE)
    const srcH = Math.max(1, imgEl.naturalHeight || imgEl.height || IMAGE_SIZE)
    const [x, y, width, height] = target.bbox

    const x0 = Math.max(0, Math.floor((x / srcW) * IMAGE_SIZE))
    const y0 = Math.max(0, Math.floor((y / srcH) * IMAGE_SIZE))
    const x1 = Math.min(IMAGE_SIZE, Math.ceil(((x + width) / srcW) * IMAGE_SIZE))
    const y1 = Math.min(IMAGE_SIZE, Math.ceil(((y + height) / srcH) * IMAGE_SIZE))

    const cropW = Math.max(1, x1 - x0)
    const cropH = Math.max(1, y1 - y0)
    const crop = input.slice([0, y0, x0, 0], [1, cropH, cropW, 3])
    return tf.image.resizeBilinear(crop, [IMAGE_SIZE, IMAGE_SIZE])
  })
}

export async function extractFeatureVectorFromImage(
  imgEl: HTMLImageElement,
  options: ExtractFeatureOptions = {},
): Promise<number[]> {
  ensureFeatureModelReady()
  const {
    flipH = false,
    rotateDeg = 0,
    useSmartCrop = true,
    featureProfile,
  } = options
  const profile = normalizeFeatureProfile(featureProfile)
  const processed = useSmartCrop
    ? await getSmartCrop(imgEl)
    : preprocessImage(imgEl)

  try {
    return tf.tidy(() => {
      let input: tf.Tensor4D = processed

      if (flipH) {
        input = tf.image.flipLeftRight(input)
      }
      if (rotateDeg !== 0) {
        const radians = (rotateDeg * Math.PI) / 180
        input = tf.image.rotateWithOffset(input, radians, 0, 0)
      }

      const embedding = mobileNetModel!.infer(input, true).flatten()
      const selectedIndices = buildSelectedIndices(embedding.shape[0] ?? 0)
      const reduced = tf.gather(embedding, selectedIndices)

      const input01 = input.add(1).div(2)
      const colorCore = input01.slice([0, 56, 56, 0], [1, 112, 112, 3])
      const meanRGB = colorCore.mean([0, 1, 2])

      const luma = colorCore.mul([0.299, 0.587, 0.114]).sum(-1)
      const lumaMean = luma.mean().expandDims(0)
      const lumaVariance = tf.moments(luma).variance
      const lumaStd = lumaVariance.sqrt().expandDims(0)
      const highLumaRatio = luma.greater(0.7).toFloat().mean().expandDims(0)
      const lowLumaRatio = luma.less(0.3).toFloat().mean().expandDims(0)

      const r = colorCore.slice([0, 0, 0, 0], [-1, -1, -1, 1])
      const g = colorCore.slice([0, 0, 0, 1], [-1, -1, -1, 1])
      const b = colorCore.slice([0, 0, 0, 2], [-1, -1, -1, 1])
      const maxRGB = r.maximum(g).maximum(b)
      const minRGB = r.minimum(g).minimum(b)
      const satMean = maxRGB.sub(minRGB).div(maxRGB.add(1e-6)).mean().expandDims(0)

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
      )

      const weightedReduced = reduced.mul(profile.embeddingWeight)
      const weightedColorSignal = colorSignal.mul(profile.colorWeight)
      const feature = tf.concat([weightedReduced, weightedColorSignal], 0)
      return Array.from(feature.dataSync())
    })
  } finally {
    processed.dispose()
  }
}

function buildColorSignalFromInput(input: tf.Tensor4D): number[] {
  return tf.tidy(() => {
    const input01 = input.add(1).div(2)
    const colorCore = input01.slice([0, 56, 56, 0], [1, 112, 112, 3])
    const meanRGB = colorCore.mean([0, 1, 2])

    const luma = colorCore.mul([0.299, 0.587, 0.114]).sum(-1)
    const lumaMean = luma.mean().expandDims(0)
    const lumaVariance = tf.moments(luma).variance
    const lumaStd = lumaVariance.sqrt().expandDims(0)
    const highLumaRatio = luma.greater(0.7).toFloat().mean().expandDims(0)
    const lowLumaRatio = luma.less(0.3).toFloat().mean().expandDims(0)

    const r = colorCore.slice([0, 0, 0, 0], [-1, -1, -1, 1])
    const g = colorCore.slice([0, 0, 0, 1], [-1, -1, -1, 1])
    const b = colorCore.slice([0, 0, 0, 2], [-1, -1, -1, 1])
    const maxRGB = r.maximum(g).maximum(b)
    const minRGB = r.minimum(g).minimum(b)
    const satMean = maxRGB.sub(minRGB).div(maxRGB.add(1e-6)).mean().expandDims(0)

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
    )

    return Array.from(colorSignal.dataSync())
  })
}

export async function extractColorSignalFromImage(
  input: SampleInput,
  options: { useSmartCrop?: boolean } = {},
): Promise<number[]> {
  const image = await loadImageFromInput(input)
  const { useSmartCrop = true } = options
  const processed = useSmartCrop ? await getSmartCrop(image) : preprocessImage(image)
  try {
    return buildColorSignalFromInput(processed)
  } finally {
    processed.dispose()
  }
}

export function mergeEmbeddingWithColorSignal(
  embedding: number[],
  colorSignal: number[],
  featureProfile?: Partial<FeatureProfile>,
): number[] {
  if (!Array.isArray(embedding) || embedding.length === 0) {
    throw new Error('embedding must be a non-empty numeric array.')
  }
  if (!Array.isArray(colorSignal) || colorSignal.length === 0) {
    throw new Error('colorSignal must be a non-empty numeric array.')
  }

  const profile = normalizeFeatureProfile(featureProfile)
  const weightedEmbedding = embedding.map((value) => value * profile.embeddingWeight)
  const weightedColorSignal = colorSignal.map((value) => value * profile.colorWeight)
  return [...weightedEmbedding, ...weightedColorSignal]
}

export async function precomputeFeatureBundle(
  input: SampleInput,
  options: {
    augment?: boolean
    useSmartCrop?: boolean
    featureProfile?: Partial<FeatureProfile>
  } = {},
): Promise<PrecomputedFeatureBundle> {
  const image = await loadImageFromInput(input)
  const { augment = false, useSmartCrop = true, featureProfile } = options
  const base = await extractFeatureVectorFromImage(image, {
    useSmartCrop,
    featureProfile,
  })

  if (!augment) {
    return { base }
  }

  const [flipH, rotateP15, rotateM15] = await Promise.all([
    extractFeatureVectorFromImage(image, { flipH: true, useSmartCrop, featureProfile }),
    extractFeatureVectorFromImage(image, { rotateDeg: 15, useSmartCrop, featureProfile }),
    extractFeatureVectorFromImage(image, { rotateDeg: -15, useSmartCrop, featureProfile }),
  ])

  return { base, flipH, rotateP15, rotateM15 }
}

function buildClassifier(
  inputDim: number,
  options: { dropout?: number; learningRate?: number; seed?: number } = {},
): tf.Sequential {
  const { dropout = 0.3, learningRate = 0.0005, seed } = options
  const kernelInitializer1 =
    seed === undefined ? 'glorotUniform' : tf.initializers.glorotUniform({ seed })
  const kernelInitializer2 =
    seed === undefined
      ? 'glorotUniform'
      : tf.initializers.glorotUniform({ seed: seed + 1 })

  const nextClassifier = tf.sequential()
  nextClassifier.add(
    tf.layers.dense({
      inputShape: [inputDim],
      units: 64,
      activation: 'relu',
      kernelInitializer: kernelInitializer1,
      biasInitializer: tf.initializers.zeros(),
    }),
  )

  if (dropout > 0) {
    nextClassifier.add(tf.layers.dropout({ rate: dropout }))
  }

  nextClassifier.add(
    tf.layers.dense({
      units: 2,
      activation: 'softmax',
      kernelInitializer: kernelInitializer2,
      biasInitializer: tf.initializers.zeros(),
    }),
  )

  nextClassifier.compile({
    optimizer: tf.train.adam(learningRate),
    loss: 'categoricalCrossentropy',
    metrics: ['accuracy'],
  })

  return nextClassifier
}

function getLogValue(logs: tf.Logs | undefined, key: string): number | null {
  const value = logs?.[key]
  return typeof value === 'number' ? value : null
}

export function getStats(): EngineStats {
  const cat = labels.filter((value) => value === 0).length
  const dog = labels.filter((value) => value === 1).length
  return {
    total: labels.length,
    byLabel: { cat, dog },
    isTrainable: cat > 0 && dog > 0,
  }
}

export async function initModel(): Promise<{ ok: true }> {
  if (mobileNetModel && objectDetectorModel) {
    return { ok: true }
  }

  if (!initPromise) {
    initPromise = (async () => {
      const [loadedMobileNet, loadedDetector] = await Promise.all([
        mobilenet.load(),
        cocoSsd.load(),
      ])
      mobileNetModel = loadedMobileNet
      objectDetectorModel = loadedDetector
    })()
  }

  try {
    await initPromise
    return { ok: true }
  } catch (error) {
    initPromise = null
    throw error
  }
}

export async function reinitializeModel(): Promise<{ ok: true }> {
  if (classifier) {
    classifier.dispose()
    classifier = null
  }

  ;(mobileNetModel as unknown as { dispose?: () => void } | null)?.dispose?.()
  ;(objectDetectorModel as unknown as { dispose?: () => void } | null)?.dispose?.()

  mobileNetModel = null
  objectDetectorModel = null
  initPromise = null

  return initModel()
}

export async function addLabeledSample(
  input: SampleInput,
  label: PetLabelIndex,
  options: AddSampleOptions = {},
): Promise<{ ok: true } & EngineStats> {
  ensureFeatureModelReady()
  if (label !== 0 && label !== 1) {
    throw new Error('label must be 0(cat) or 1(dog)')
  }

  const {
    weight = 1,
    augment = false,
    useSmartCrop = true,
    featureProfile,
    precomputed,
  } = options
  const repeatCount = Math.max(1, Math.floor(weight))
  logMemorySnapshot('addLabeledSample:start')
  let image: HTMLImageElement | null = null
  const loadImage = async () => {
    if (image) return image
    image = await loadImageFromInput(input)
    return image
  }

  const baseVector =
    precomputed?.base ??
    await extractFeatureVectorFromImage(await loadImage(), {
      useSmartCrop,
      featureProfile,
    })

  const pushLabeledVector = (candidate: number[]) => {
    for (let i = 0; i < repeatCount; i += 1) {
      featureVectors.push(candidate)
      labels.push(label)
    }
  }

  pushLabeledVector(baseVector)

  if (augment) {
    const flipH =
      precomputed?.flipH ??
      await extractFeatureVectorFromImage(await loadImage(), {
        flipH: true,
        useSmartCrop,
        featureProfile,
      })
    const rotateP15 =
      precomputed?.rotateP15 ??
      await extractFeatureVectorFromImage(await loadImage(), {
        rotateDeg: 15,
        useSmartCrop,
        featureProfile,
      })
    const rotateM15 =
      precomputed?.rotateM15 ??
      await extractFeatureVectorFromImage(await loadImage(), {
        rotateDeg: -15,
        useSmartCrop,
        featureProfile,
      })

    pushLabeledVector(flipH)
    pushLabeledVector(rotateP15)
    pushLabeledVector(rotateM15)
  }

  logMemorySnapshot('addLabeledSample:end')

  return { ok: true, ...getStats() }
}

export async function trainClassifier(
  options: TrainOptions = {},
): Promise<{ ok: true; epochs: number; finalAcc: number }> {
  const stats = getStats()
  if (stats.total === 0) {
    throw new Error('Need at least one sample for training.')
  }

  const epochs = options.epochs ?? 50
  const dropout = options.dropout ?? 0.3
  const learningRate = options.learningRate ?? 0.0005
  const earlyStopAcc = options.earlyStopAcc ?? null
  const validationSplit = options.validationSplit ?? 0
  const seed = options.seed ?? null
  const deterministic = seed !== null

  const baseTrainingSet = deterministic
    ? fisherYatesShuffle(featureVectors, labels, seed)
    : { vectors: featureVectors, labels }

  const trainingSet = (() => {
    if (stats.isTrainable) return baseTrainingSet
    const dominantLabel = stats.byLabel.cat > 0 ? 0 : 1
    const oppositeLabel = dominantLabel === 0 ? 1 : 0
    const dominantSample = baseTrainingSet.vectors[0]
    if (!dominantSample || dominantSample.length === 0) {
      throw new Error('No feature vector available for single-class fallback.')
    }

    // Single-class guard: add one tiny-jitter opposite sample to keep softmax training numerically stable.
    const jitteredOpposite = dominantSample.map((value, index) => value + ((index % 2 === 0) ? 1e-6 : -1e-6))
    return {
      vectors: [...baseTrainingSet.vectors, jitteredOpposite],
      labels: [...baseTrainingSet.labels, oppositeLabel as PetLabelIndex],
    }
  })()

  const inputDim = trainingSet.vectors[0]?.length ?? 0
  if (inputDim <= 0) {
    throw new Error('No feature vector available for training.')
  }

  if (classifier) {
    classifier.dispose()
  }
  classifier = buildClassifier(inputDim, {
    dropout,
    learningRate,
    seed: deterministic ? seed : undefined,
  })

  const xs = tf.tensor2d(trainingSet.vectors, [trainingSet.vectors.length, inputDim])
  const ysIdx = tf.tensor1d(trainingSet.labels, 'int32')
  const ys = tf.oneHot(ysIdx, 2)
  let finalAcc = 0

  try {
    await classifier.fit(xs, ys, {
      epochs,
      batchSize: Math.min(8, trainingSet.vectors.length),
      shuffle: !deterministic,
      validationSplit,
      callbacks: {
        onEpochEnd: async (epoch, logs) => {
          const acc = getLogValue(logs, 'acc') ?? getLogValue(logs, 'accuracy') ?? 0
          const valAcc =
            getLogValue(logs, 'val_acc') ?? getLogValue(logs, 'val_accuracy')
          finalAcc = acc

          if (options.onEpoch) {
            options.onEpoch({
              epoch: epoch + 1,
              totalEpochs: epochs,
              acc,
              valAcc,
            })
          }

          if (earlyStopAcc !== null && acc >= earlyStopAcc && classifier) {
            classifier.stopTraining = true
          }
          await tf.nextFrame()
        },
      },
    })
  } finally {
    xs.dispose()
    ysIdx.dispose()
    ys.dispose()
  }

  return { ok: true, epochs, finalAcc }
}

export async function predict(
  input: SampleInput,
  options: PredictOptions = {},
): Promise<PredictResult> {
  ensureFeatureModelReady()
  if (!classifier) {
    throw new Error('Classifier is not trained yet.')
  }

  const image = await loadImageFromInput(input)
  const feature = await extractFeatureVectorFromImage(image, {
    useSmartCrop: options.useSmartCrop,
    featureProfile: options.featureProfile,
  })

  const inputTensor = tf.tensor2d([feature])
  const outputTensor = classifier.predict(inputTensor) as tf.Tensor

  try {
    const probabilities = Array.from(await outputTensor.data())
    const catProb = probabilities[0] ?? 0
    const dogProb = probabilities[1] ?? 0
    return {
      ok: true,
      label: dogProb > catProb ? 'dog' : 'cat',
      catProb,
      dogProb,
    }
  } finally {
    inputTensor.dispose()
    outputTensor.dispose()
  }
}

export function addEmbeddingSample(
  embedding: number[],
  label: PetLabelIndex,
  weight = 1,
): { ok: true } & EngineStats {
  if (!Array.isArray(embedding) || embedding.length === 0) {
    throw new Error('embedding must be a non-empty numeric array.')
  }
  if (label !== 0 && label !== 1) {
    throw new Error('label must be 0(cat) or 1(dog)')
  }
  const repeatCount = Math.max(1, Math.floor(weight))
  for (let i = 0; i < repeatCount; i += 1) {
    featureVectors.push(embedding)
    labels.push(label)
  }
  return { ok: true, ...getStats() }
}

export async function predictFromEmbedding(
  embedding: number[],
): Promise<PredictResult> {
  if (!classifier) {
    throw new Error('Classifier is not trained yet.')
  }
  if (!Array.isArray(embedding) || embedding.length === 0) {
    throw new Error('embedding must be a non-empty numeric array.')
  }

  const inputTensor = tf.tensor2d([embedding])
  const outputTensor = classifier.predict(inputTensor) as tf.Tensor

  try {
    const probabilities = Array.from(await outputTensor.data())
    const catProb = probabilities[0] ?? 0
    const dogProb = probabilities[1] ?? 0
    return {
      ok: true,
      label: dogProb > catProb ? 'dog' : 'cat',
      catProb,
      dogProb,
    }
  } finally {
    inputTensor.dispose()
    outputTensor.dispose()
  }
}

export async function resetSession(): Promise<{ ok: true } & EngineStats> {
  featureVectors.length = 0
  labels.length = 0
  if (classifier) {
    classifier.dispose()
    classifier = null
  }
  return { ok: true, ...getStats() }
}
