/**
 * useModel — MobileNet Feature Extractor + Classifier 리액트 훅
 *
 * PetPage에서 이 훅을 호출하면:
 * 1. MobileNet v2를 비동기 로드
 * 2. 분류기 Head를 초기화
 * 3. 학습/예측 함수를 반환
 *
 * 컴포넌트 언마운트 시 자동으로 GPU 메모리를 해제한다.
 */
import { useState, useEffect, useCallback, useRef } from 'react'
import * as tf from '@tensorflow/tfjs'
import {
  loadFeatureExtractor,
  createClassifierHead,
  type FeatureExtractor,
  type Classifier,
} from '../utils/modelLoader'
import { imagesToBatch, labelsToTensor } from '../utils/preprocessImage'

export interface TrainingProgress {
  epoch: number
  totalEpochs: number
  accuracy: number
  loss: number
}

export interface UseModelReturn {
  /** 모델 로딩 완료 여부 */
  isReady: boolean
  /** 현재 로딩/학습 중 여부 */
  isLoading: boolean
  /** 에러 메시지 */
  error: string | null
  /** 학습 진행 상태 */
  progress: TrainingProgress | null
  /**
   * 이미지 배열 + 라벨 배열로 분류기를 학습시킨다.
   * @param images 학습 이미지 (HTMLImageElement[])
   * @param labels 각 이미지의 클래스 인덱스 (0 또는 1)
   */
  trainModel: (
    images: HTMLImageElement[],
    labels: number[],
  ) => Promise<void>
  /**
   * 이미지 배열에 대해 예측을 수행한다.
   * @returns 각 이미지의 [고양이 확률, 강아지 확률] 배열
   */
  predictImages: (images: HTMLImageElement[]) => Promise<number[][]>
  /** 분류기 가중치를 초기화하여 재학습 가능하게 한다 */
  resetClassifier: () => void
}

const TOTAL_EPOCHS = 20

export default function useModel(): UseModelReturn {
  const [isReady, setIsReady] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [progress, setProgress] = useState<TrainingProgress | null>(null)

  const extractorRef = useRef<FeatureExtractor | null>(null)
  const classifierRef = useRef<Classifier | null>(null)

  // ── 초기 로드 ──
  useEffect(() => {
    let cancelled = false

    const init = async () => {
      try {
        setIsLoading(true)
        setError(null)

        // WebGL 백엔드 설정
        await tf.setBackend('webgl')
        await tf.ready()

        // MobileNet 로드
        const extractor = await loadFeatureExtractor()
        if (cancelled) {
          extractor.dispose()
          return
        }

        extractorRef.current = extractor

        // 분류기 Head 생성
        classifierRef.current = createClassifierHead()

        setIsReady(true)
      } catch (e) {
        if (!cancelled) {
          setError(
            e instanceof Error ? e.message : 'MobileNet 로딩에 실패했습니다.',
          )
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    init()

    return () => {
      cancelled = true
      extractorRef.current?.dispose()
      classifierRef.current?.dispose()
    }
  }, [])

  // ── 학습 ──
  const trainModel = useCallback(
    async (images: HTMLImageElement[], labels: number[]) => {
      const extractor = extractorRef.current
      const classifier = classifierRef.current
      if (!extractor || !classifier) {
        throw new Error('모델이 아직 준비되지 않았습니다.')
      }

      setIsLoading(true)
      setError(null)
      setProgress(null)

      try {
        // 이미지 → 텐서 배치
        const batch = imagesToBatch(images)
        // Feature 추출
        const features = extractor.extractFeatures(batch)
        const labelTensor = labelsToTensor(labels)

        // 학습 실행
        await classifier.train(features, labelTensor, (epoch, logs) => {
          setProgress({
            epoch: epoch + 1,
            totalEpochs: TOTAL_EPOCHS,
            accuracy: logs?.acc ?? 0,
            loss: logs?.loss ?? 0,
          })
        })

        // 텐서 정리
        batch.dispose()
        features.dispose()
        labelTensor.dispose()
      } catch (e) {
        setError(
          e instanceof Error ? e.message : '학습 중 오류가 발생했습니다.',
        )
      } finally {
        setIsLoading(false)
      }
    },
    [],
  )

  // ── 예측 ──
  const predictImages = useCallback(
    async (images: HTMLImageElement[]): Promise<number[][]> => {
      const extractor = extractorRef.current
      const classifier = classifierRef.current
      if (!extractor || !classifier) {
        throw new Error('모델이 아직 준비되지 않았습니다.')
      }

      const batch = imagesToBatch(images)
      const features = extractor.extractFeatures(batch)
      const predictions = classifier.predict(features)
      const result = (await predictions.array()) as number[][]

      batch.dispose()
      features.dispose()
      predictions.dispose()

      return result
    },
    [],
  )

  // ── 분류기 리셋 (2차 재학습 시 사용) ──
  const resetClassifier = useCallback(() => {
    classifierRef.current?.dispose()
    classifierRef.current = createClassifierHead()
    setProgress(null)
  }, [])

  return {
    isReady,
    isLoading,
    error,
    progress,
    trainModel,
    predictImages,
    resetClassifier,
  }
}
