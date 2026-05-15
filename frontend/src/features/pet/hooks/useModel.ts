/* eslint-disable react-hooks/exhaustive-deps */
import { useCallback, useEffect, useRef, useState } from 'react'
import * as tf from '@tensorflow/tfjs'
import {
  addEmbeddingSample,
  addLabeledSample,
  extractColorSignalFromImage,
  mergeEmbeddingWithColorSignal,
  predict,
  predictFromEmbedding,
  precomputeFeatureBundle,
  reinitializeModel,
  resetSession,
  type ServerTestSample,
  type ServerTrainSample,
  trainClassifier,
  type PetLabelIndex,
  type PrecomputedFeatureBundle,
} from '../utils/petEngine'
import {
  getFeatureProfile,
  getUseSmartCrop,
  getRoundConfig,
  toTrainOptions,
  type PetRound,
} from '../utils/petRoundConfig'

export interface TrainingProgress {
  epoch: number
  totalEpochs: number
  accuracy: number
  loss: number
}

export interface TrainModelOptions {
  round?: PetRound
  concurrency?: number
  sampleWeights?: number[]
}

export interface PredictImagesOptions {
  round?: PetRound
}

export interface PrecomputeOptions {
  round?: PetRound
  augment?: boolean
}

export interface UseModelReturn {
  isReady: boolean
  isLoading: boolean
  error: string | null
  progress: TrainingProgress | null
  precomputeFeature: (
    image: HTMLImageElement,
    options?: PrecomputeOptions,
  ) => Promise<void>
  trainModel: (
    images: HTMLImageElement[],
    labels: number[],
    options?: TrainModelOptions,
  ) => Promise<void>
  predictImages: (
    images: HTMLImageElement[],
    options?: PredictImagesOptions,
  ) => Promise<number[][]>
  trainFromEmbeddings: (
    samples: ServerTrainSample[],
    options?: TrainModelOptions & {
      resolveImageForSample?: (sample: ServerTrainSample) => Promise<HTMLImageElement | null>
    },
  ) => Promise<void>
  predictFromEmbeddings: (
    samples: ServerTestSample[],
    options?: {
      round?: PetRound
      resolveImageForSample?: (sample: ServerTestSample) => Promise<HTMLImageElement | null>
    },
  ) => Promise<number[][]>
  resetClassifier: () => void
}

const PET_PREFERRED_BACKEND: 'cpu' | 'webgl' = 'webgl'

function clampConcurrency(value: number | undefined): number {
  if (!value || Number.isNaN(value)) return 1
  return Math.max(1, Math.min(2, Math.floor(value)))
}

function toErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback
}

function isWebGLShaderCompileError(error: unknown): boolean {
  if (!(error instanceof Error)) return false
  const message = error.message.toLowerCase()
  return (
    message.includes('failed to compile fragment shader') ||
    message.includes('failed to link vertex and fragment shaders') ||
    message.includes('webgl') ||
    message.includes('shader')
  )
}

async function runWithConcurrency<T>(
  jobs: Array<() => Promise<T>>,
  limit: number,
): Promise<Array<PromiseSettledResult<T>>> {
  const results: Array<PromiseSettledResult<T>> = new Array(jobs.length)
  let cursor = 0

  const worker = async () => {
    while (true) {
      const index = cursor
      cursor += 1
      if (index >= jobs.length) break

      try {
        const value = await jobs[index]()
        results[index] = { status: 'fulfilled', value }
      } catch (reason) {
        results[index] = { status: 'rejected', reason }
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(limit, jobs.length) }, worker))
  return results
}

export default function useModel(): UseModelReturn {
  const [isReady, setIsReady] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [progress, setProgress] = useState<TrainingProgress | null>(null)

  const precomputeCacheRef = useRef<Map<string, Promise<PrecomputedFeatureBundle>>>(
    new Map(),
  )
  const backendRef = useRef<string>('unknown')
  const imageKeyMapRef = useRef<WeakMap<HTMLImageElement, string>>(new WeakMap())
  const imageKeySeqRef = useRef(0)

  const getImageIdentity = useCallback((image: HTMLImageElement): string => {
    const sourceKey = image.dataset?.petSourceKey
    if (sourceKey) return sourceKey

    const srcKey = image.currentSrc || image.src
    if (srcKey) return srcKey

    const existing = imageKeyMapRef.current.get(image)
    if (existing) return existing

    imageKeySeqRef.current += 1
    const generated = `image:${imageKeySeqRef.current}`
    imageKeyMapRef.current.set(image, generated)
    return generated
  }, [])

  const makeCacheKey = useCallback(
    (
      image: HTMLImageElement,
      round: PetRound,
      augment: boolean,
      useSmartCrop: boolean,
    ): string =>
      `${getImageIdentity(image)}|${round}|augment:${augment ? '1' : '0'}|smart:${useSmartCrop ? '1' : '0'}`,
    [getImageIdentity],
  )

  const precomputeFeature = useCallback(
    async (image: HTMLImageElement, options: PrecomputeOptions = {}) => {
      const round = options.round ?? 'round1'
      const roundConfig = getRoundConfig(round)
      const augment = options.augment ?? roundConfig.trainingConfig.augment
      const useSmartCrop = getUseSmartCrop(round)
      const featureProfile = getFeatureProfile(round)
      const cacheKey = makeCacheKey(image, round, augment, useSmartCrop)

      const existing = precomputeCacheRef.current.get(cacheKey)
      if (existing) {
        await existing
        return
      }

      const task = precomputeFeatureBundle(image, {
        augment,
        useSmartCrop,
        featureProfile,
      }).catch(
        (precomputeError) => {
          precomputeCacheRef.current.delete(cacheKey)
          throw precomputeError
        },
      )
      precomputeCacheRef.current.set(cacheKey, task)
      await task
    },
    [makeCacheKey],
  )

  const setBackendOrThrow = useCallback(async (target: 'cpu' | 'webgl') => {
    const ok = await tf.setBackend(target)
    await tf.ready()
    const current = tf.getBackend()
    backendRef.current = current
    if (!ok || current !== target) {
      throw new Error(`TensorFlow backend switch failed: requested=${target}, current=${current}, ok=${ok}`)
    }
  }, [])

  const switchToCpuBackend = useCallback(async () => {
    if (backendRef.current === 'cpu') return
    await setBackendOrThrow('cpu')
  }, [setBackendOrThrow])

  useEffect(() => {
    let cancelled = false

    const init = async () => {
      try {
        setIsLoading(true)
        setError(null)

        await tf.ready()
        if (PET_PREFERRED_BACKEND === 'cpu') {
          await switchToCpuBackend()
        } else {
          try {
            await setBackendOrThrow('webgl')
          } catch {
            await switchToCpuBackend()
          }
        }
        if (cancelled) return
        setIsReady(true)
      } catch (initError) {
        if (!cancelled) {
          setError(toErrorMessage(initError, '모델 초기화에 실패했습니다.'))
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    void init()

    return () => {
      cancelled = true
      precomputeCacheRef.current.clear()
      void resetSession()
    }
  }, [setBackendOrThrow, switchToCpuBackend])

  const trainModel = useCallback(
    async (
      images: HTMLImageElement[],
      labels: number[],
      options: TrainModelOptions = {},
    ) => {
      if (images.length !== labels.length) {
        throw new Error('이미지 수와 라벨 수가 일치하지 않습니다.')
      }
      if (options.sampleWeights && options.sampleWeights.length !== images.length) {
        throw new Error('sampleWeights 길이는 이미지 수와 동일해야 합니다.')
      }

      const round = options.round ?? 'round1'
      const concurrency = clampConcurrency(options.concurrency)
      const sampleWeights = options.sampleWeights
      const roundConfig = getRoundConfig(round)
      const useSmartCrop = getUseSmartCrop(round)
      const featureProfile = getFeatureProfile(round)
      const trainOptions = toTrainOptions(round)

      setIsLoading(true)
      setError(null)
      setProgress(null)

      const runTraining = async () => {
        await resetSession()

        const jobs = images.map((image, index) => async () => {
          const rawLabel = labels[index]
          if (rawLabel !== 0 && rawLabel !== 1) {
            throw new Error(`유효하지 않은 라벨 값입니다: ${rawLabel}`)
          }
          const rawWeight = sampleWeights?.[index] ?? 1
          if (!Number.isFinite(rawWeight) || rawWeight <= 0) {
            throw new Error(`유효하지 않은 sample weight 값입니다: ${rawWeight}`)
          }

          const label = rawLabel as PetLabelIndex
          const augment = roundConfig.trainingConfig.augment
          const cacheKey = makeCacheKey(image, round, augment, useSmartCrop)
          let precomputed: PrecomputedFeatureBundle | undefined

          const cachedTask = precomputeCacheRef.current.get(cacheKey)
          if (cachedTask) {
            try {
              precomputed = await cachedTask
            } catch {
              precomputed = undefined
            }
          }

          await addLabeledSample(image, label, {
            weight: rawWeight,
            augment,
            useSmartCrop,
            featureProfile,
            precomputed,
          })
        })

        const settled = await runWithConcurrency(jobs, concurrency)
        const failed = settled.filter((result) => result.status === 'rejected')
        if (failed.length > 0) {
          const firstReason = failed[0]?.status === 'rejected'
            ? toErrorMessage(failed[0].reason, 'unknown error')
            : 'unknown error'
          throw new Error(`학습 샘플 적재 실패: ${failed.length}건 (첫 오류: ${firstReason})`)
        }

        await trainClassifier({
          ...trainOptions,
          onEpoch: ({ epoch, totalEpochs, acc }) => {
            setProgress({
              epoch,
              totalEpochs,
              accuracy: acc,
              loss: 0,
            })
          },
        })
      }

      try {
        await runTraining()
      } catch (trainError) {
        if (isWebGLShaderCompileError(trainError) && backendRef.current !== 'cpu') {
          await switchToCpuBackend()
          await reinitializeModel()
          precomputeCacheRef.current.clear()
          await runTraining()
          return
        }

        setError(toErrorMessage(trainError, '학습 중 오류가 발생했습니다.'))
        throw trainError
      } finally {
        setIsLoading(false)
      }
    },
    [makeCacheKey, switchToCpuBackend],
  )

  const predictImages = useCallback(
    async (
      images: HTMLImageElement[],
      options: PredictImagesOptions = {},
    ): Promise<number[][]> => {
      const round = options.round ?? 'round1'
      const useSmartCrop = getUseSmartCrop(round)
      const featureProfile = getFeatureProfile(round)

      const runPredictLoop = async () => {
        const predictions: number[][] = []
        for (const image of images) {
          const result = await predict(image, { useSmartCrop, featureProfile })
          predictions.push([result.catProb, result.dogProb])
          await tf.nextFrame()
        }
        return predictions
      }

      try {
        return await runPredictLoop()
      } catch (predictError) {
        if (isWebGLShaderCompileError(predictError) && backendRef.current !== 'cpu') {
          await switchToCpuBackend()
          return runPredictLoop()
        }
        throw predictError
      }
    },
    [switchToCpuBackend],
  )

  const trainFromEmbeddings = useCallback(
    async (
      samples: ServerTrainSample[],
      options: TrainModelOptions & {
        resolveImageForSample?: (sample: ServerTrainSample) => Promise<HTMLImageElement | null>
      } = {},
    ) => {
      if (samples.length === 0) {
        throw new Error('학습 샘플이 비어 있습니다.')
      }

      const trainOptions = toTrainOptions(options.round ?? 'round1')
      const round = options.round ?? 'round1'
      const useSmartCrop = getUseSmartCrop(round)
      const featureProfile = getFeatureProfile(round)
      setIsLoading(true)
      setError(null)
      setProgress(null)

      try {
        await resetSession()
        for (const sample of samples) {
          const label = sample.label === 'DOG' ? 1 : 0
          let embeddingVector = sample.embedding
          const image = await options.resolveImageForSample?.(sample)
          if (image) {
            const colorSignal = await extractColorSignalFromImage(image, { useSmartCrop })
            embeddingVector = mergeEmbeddingWithColorSignal(sample.embedding, colorSignal, featureProfile)
          }
          addEmbeddingSample(embeddingVector, label as PetLabelIndex)
        }
        await trainClassifier({
          ...trainOptions,
          onEpoch: ({ epoch, totalEpochs, acc }) => {
            setProgress({
              epoch,
              totalEpochs,
              accuracy: acc,
              loss: 0,
            })
          },
        })
      } catch (error) {
        setError(toErrorMessage(error, '임베딩 학습 중 오류가 발생했습니다.'))
        throw error
      } finally {
        setIsLoading(false)
      }
    },
    [],
  )

  const predictFromEmbeddings = useCallback(
    async (
      samples: ServerTestSample[],
      options: {
        round?: PetRound
        resolveImageForSample?: (sample: ServerTestSample) => Promise<HTMLImageElement | null>
      } = {},
    ): Promise<number[][]> => {
      const round = options.round ?? 'round1'
      const useSmartCrop = getUseSmartCrop(round)
      const featureProfile = getFeatureProfile(round)
      const predictions: number[][] = []
      for (const sample of samples) {
        let embeddingVector = sample.embedding
        const image = await options.resolveImageForSample?.(sample)
        if (image) {
          const colorSignal = await extractColorSignalFromImage(image, { useSmartCrop })
          embeddingVector = mergeEmbeddingWithColorSignal(sample.embedding, colorSignal, featureProfile)
        }
        const result = await predictFromEmbedding(embeddingVector)
        predictions.push([result.catProb, result.dogProb])
      }
      return predictions
    },
    [],
  )

  const resetClassifier = useCallback(() => {
    setProgress(null)
    setError(null)
    precomputeCacheRef.current.clear()
    void resetSession().catch((resetError) => {
      setError(toErrorMessage(resetError, '세션 초기화에 실패했습니다.'))
    })
  }, [])

  return {
    isReady,
    isLoading,
    error,
    progress,
    precomputeFeature,
    trainModel,
    predictImages,
    trainFromEmbeddings,
    predictFromEmbeddings,
    resetClassifier,
  }
}
