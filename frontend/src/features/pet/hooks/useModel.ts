import { useCallback, useEffect, useRef, useState } from 'react'
import * as tf from '@tensorflow/tfjs'
import {
  addLabeledSample,
  initModel,
  predict,
  precomputeFeatureBundle,
  resetSession,
  trainClassifier,
  type PetLabelIndex,
  type PrecomputedFeatureBundle,
} from '../utils/petEngine'
import {
  getFeatureProfile,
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
  resetClassifier: () => void
}

function clampConcurrency(value: number | undefined): number {
  if (!value || Number.isNaN(value)) return 3
  return Math.max(1, Math.min(4, Math.floor(value)))
}

function toErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback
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
  const imageKeyMapRef = useRef<WeakMap<HTMLImageElement, string>>(new WeakMap())
  const imageKeySeqRef = useRef(0)

  const getImageIdentity = useCallback((image: HTMLImageElement): string => {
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
    (image: HTMLImageElement, round: PetRound, augment: boolean): string =>
      `${getImageIdentity(image)}|${round}|augment:${augment ? '1' : '0'}`,
    [getImageIdentity],
  )

  const precomputeFeature = useCallback(
    async (image: HTMLImageElement, options: PrecomputeOptions = {}) => {
      const round = options.round ?? 'round1'
      const roundConfig = getRoundConfig(round)
      const augment = options.augment ?? roundConfig.trainingConfig.augment
      const featureProfile = getFeatureProfile(round)
      const cacheKey = makeCacheKey(image, round, augment)

      const existing = precomputeCacheRef.current.get(cacheKey)
      if (existing) {
        await existing
        return
      }

      const task = precomputeFeatureBundle(image, { augment, featureProfile }).catch(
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

  useEffect(() => {
    let cancelled = false

    const init = async () => {
      try {
        setIsLoading(true)
        setError(null)

        await tf.ready()
        await initModel()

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
  }, [])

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
      const featureProfile = getFeatureProfile(round)
      const trainOptions = toTrainOptions(round)

      setIsLoading(true)
      setError(null)
      setProgress(null)

      try {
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
          const cacheKey = makeCacheKey(image, round, augment)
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
            featureProfile,
            precomputed,
          })
        })

        const settled = await runWithConcurrency(jobs, concurrency)
        const failed = settled.filter((result) => result.status === 'rejected')
        if (failed.length > 0) {
          throw new Error(`학습 샘플 적재 실패: ${failed.length}건`)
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
      } catch (trainError) {
        setError(toErrorMessage(trainError, '학습 중 오류가 발생했습니다.'))
        throw trainError
      } finally {
        setIsLoading(false)
      }
    },
    [makeCacheKey],
  )

  const predictImages = useCallback(
    async (
      images: HTMLImageElement[],
      options: PredictImagesOptions = {},
    ): Promise<number[][]> => {
      const round = options.round ?? 'round1'
      const featureProfile = getFeatureProfile(round)

      const predictions = await Promise.all(
        images.map(async (image) => {
          const result = await predict(image, { featureProfile })
          return [result.catProb, result.dogProb]
        }),
      )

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
    resetClassifier,
  }
}
