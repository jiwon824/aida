import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as tf from '@tensorflow/tfjs'

const PET_MODEL_URL = '/models/pet/model.json'
const MODEL_INPUT_SIZE = 224
const DEFAULT_CLASS_NAMES = ['cat', 'dog']

type PredictableModel = tf.GraphModel | tf.LayersModel
export type AnalyzeSource = HTMLImageElement | HTMLCanvasElement

export interface PredictionResultItem {
  className: string
  probability: number
}

interface UsePetModelOptions {
  modelUrl?: string
  classNames?: string[]
}

interface UsePetModelResult {
  isLoading: boolean
  predictionResult: PredictionResultItem[] | null
  error: string | null
  analyzeImage: (source: AnalyzeSource) => Promise<PredictionResultItem[]>
}

function isLayersModel(model: PredictableModel): model is tf.LayersModel {
  return 'layers' in model
}

async function loadModelWithFallback(modelUrl: string): Promise<PredictableModel> {
  try {
    return await tf.loadLayersModel(modelUrl)
  } catch (layersError) {
    try {
      return await tf.loadGraphModel(modelUrl)
    } catch (graphError) {
      const reason = layersError instanceof Error ? layersError.message : String(layersError)
      const fallbackReason = graphError instanceof Error ? graphError.message : String(graphError)
      throw new Error(
        `Failed to load model from ${modelUrl}. layers: ${reason}. graph: ${fallbackReason}`,
      )
    }
  }
}

function mapToPredictionItems(
  scores: ArrayLike<number>,
  classNames: string[],
): PredictionResultItem[] {
  return Array.from(scores)
    .map((score, index) => ({
      className: classNames[index] ?? `class_${index}`,
      probability: Number(score),
    }))
    .sort((a, b) => b.probability - a.probability)
}

export function usePetModel(options: UsePetModelOptions = {}): UsePetModelResult {
  const modelUrl = options.modelUrl ?? PET_MODEL_URL
  const classNames = options.classNames ?? DEFAULT_CLASS_NAMES

  const [isLoading, setIsLoading] = useState(true)
  const [predictionResult, setPredictionResult] = useState<PredictionResultItem[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  const modelRef = useRef<PredictableModel | null>(null)
  const classNamesRef = useRef(classNames)

  useEffect(() => {
    classNamesRef.current = classNames
  }, [classNames])

  useEffect(() => {
    let cancelled = false

    const loadModel = async () => {
      try {
        setIsLoading(true)
        setError(null)

        await tf.ready()
        const model = await loadModelWithFallback(modelUrl)

        if (cancelled) {
          model.dispose()
          return
        }

        modelRef.current = model
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : 'Failed to load pet model.')
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    void loadModel()

    return () => {
      cancelled = true
      modelRef.current?.dispose()
      modelRef.current = null
    }
  }, [modelUrl])

  const analyzeImage = useCallback(async (source: AnalyzeSource): Promise<PredictionResultItem[]> => {
    const model = modelRef.current
    if (!model) {
      throw new Error('Model is not loaded yet.')
    }

    let inputTensor: tf.Tensor4D | null = null
    let outputTensor: tf.Tensor | null = null

    try {
      setError(null)

      inputTensor = tf.tidy(() => {
        const pixels = tf.browser.fromPixels(source)
        const resized = tf.image.resizeBilinear(pixels, [MODEL_INPUT_SIZE, MODEL_INPUT_SIZE])
        const normalized = resized.toFloat().div(255)
        return normalized.expandDims(0)
      })

      const prediction = isLayersModel(model)
        ? model.predict(inputTensor)
        : model.execute(inputTensor)

      const firstTensor = Array.isArray(prediction) ? prediction[0] : prediction
      if (!(firstTensor instanceof tf.Tensor)) {
        throw new Error('Model output is not a tensor.')
      }

      outputTensor = firstTensor
      const flattened = outputTensor.reshape([-1])
      const scores = await flattened.data()
      flattened.dispose()

      const parsed = mapToPredictionItems(scores, classNamesRef.current)
      setPredictionResult(parsed)
      return parsed
    } catch (predictError) {
      const message = predictError instanceof Error ? predictError.message : 'Failed to analyze image.'
      setError(message)
      throw predictError
    } finally {
      inputTensor?.dispose()
      outputTensor?.dispose()
    }
  }, [])

  return useMemo(
    () => ({
      isLoading,
      predictionResult,
      error,
      analyzeImage,
    }),
    [isLoading, predictionResult, error, analyzeImage],
  )
}

export default usePetModel
