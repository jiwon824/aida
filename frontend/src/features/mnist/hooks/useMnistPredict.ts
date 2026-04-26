import { useEffect, useState } from 'react'

import type { MnistPredictionState } from '@/features/mnist/components/MnistResultPanel'
import type { MnistStorage } from '@/features/mnist/storage/mnistStorage'
import type { MnistStageId } from '@/features/mnist/types'
import { loadMnistModel, predictMnist } from '@/features/mnist/utils/mnistModel'

const defaultPrediction: MnistPredictionState = {
  description: '숫자를 그리면 예측 결과가 여기에 표시됩니다.',
  featuredLabel: '?',
  featuredScore: '대기 중',
  items: [
    { label: '-', score: '--' },
    { label: '-', score: '--' },
    { label: '-', score: '--' },
  ],
  status: 'idle',
  statusLabel: '준비됨',
}

export function useMnistPredict(storage: MnistStorage, currentStage: MnistStageId) {
  const [isModelReady, setIsModelReady] = useState(false)
  const [isPredicting, setIsPredicting] = useState(false)
  const [prediction, setPrediction] = useState<MnistPredictionState>(defaultPrediction)

  useEffect(() => {
    let cancelled = false

    loadMnistModel()
      .then(() => {
        if (!cancelled) setIsModelReady(true)
      })
      .catch(() => {
        if (!cancelled) {
          setPrediction({
            ...defaultPrediction,
            description: '모델을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.',
            status: 'error',
            statusLabel: '불러오기 실패',
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  const resetPrediction = () => setPrediction(defaultPrediction)

  const handlePredict = async (canvas: HTMLCanvasElement): Promise<boolean> => {
    setIsPredicting(true)
    setPrediction((p) => ({
      ...p,
      status: 'loading',
      statusLabel: '예측 중',
      description: '그린 숫자를 분석하고 있습니다.',
    }))

    try {
      const result = await predictMnist(canvas)

      if (result.activePixelCount === 0) {
        setPrediction({
          ...defaultPrediction,
          description: '숫자를 먼저 그려주세요.',
          status: 'error',
          statusLabel: '입력 필요',
        })
        return false
      }

      const [first, second, third] = result.topCandidates
      setPrediction({
        description: `${first.digit}일 가능성이 가장 높습니다. 아래에서 다른 후보도 확인해보세요.`,
        featuredLabel: first.digit,
        featuredScore: `${(first.score * 100).toFixed(1)}%`,
        items: [first, second, third].map((c) => ({
          label: c.digit,
          score: `${(c.score * 100).toFixed(1)}%`,
        })),
        status: 'success',
        statusLabel: '예측 완료',
      })

      if (currentStage === 'baseline-test') {
        storage.addBaselineRecord({ predicted: Number(first.digit), confidence: first.score })
      } else if (currentStage === 'retest-round1') {
        storage.addEvalRecord(1, { predicted: Number(first.digit), confidence: first.score })
      } else if (currentStage === 'retest-round2') {
        storage.addEvalRecord(2, { predicted: Number(first.digit), confidence: first.score })
      }
      return true
    } catch {
      setPrediction({
        ...defaultPrediction,
        description: '예측 중 문제가 발생했습니다. 다시 시도해주세요.',
        status: 'error',
        statusLabel: '예측 실패',
      })
      return false
    } finally {
      setIsPredicting(false)
    }
  }

  return { isModelReady, isPredicting, prediction, handlePredict, resetPrediction }
}
