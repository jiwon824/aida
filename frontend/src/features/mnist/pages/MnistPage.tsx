import './mnist.css'

import { useEffect, useState } from 'react'

import MnistDrawPanel from '@/features/mnist/components/MnistDrawPanel'
import MnistNotePanel from '@/features/mnist/components/MnistNotePanel'
import MnistResultPanel, {
  type MnistPredictionState,
} from '@/features/mnist/components/MnistResultPanel'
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

const guideSteps = [
  '마우스나 손가락으로 숫자를 그려보세요.',
  '다시 쓰기로 지운 뒤 다시 입력할 수 있습니다.',
  '그림을 완성한 뒤 예측하기를 누르면 결과가 표시됩니다.',
]

export default function MnistPage() {
  const [hasDrawing, setHasDrawing] = useState(false)
  const [isModelReady, setIsModelReady] = useState(false)
  const [isPredicting, setIsPredicting] = useState(false)
  const [prediction, setPrediction] = useState<MnistPredictionState>(defaultPrediction)

  useEffect(() => {
    let cancelled = false

    loadMnistModel()
      .then(() => {
        if (cancelled) {
          return
        }

        setIsModelReady(true)
      })
      .catch(() => {
        if (cancelled) {
          return
        }

        setPrediction({
          ...defaultPrediction,
          description: '모델을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.',
          status: 'error',
          statusLabel: '불러오기 실패',
        })
      })

    return () => {
      cancelled = true
    }
  }, [])

  const handleClear = () => {
    setHasDrawing(false)
    setPrediction(defaultPrediction)
  }

  const handlePredict = async (canvas: HTMLCanvasElement) => {
    setIsPredicting(true)
    setPrediction((currentPrediction) => ({
      ...currentPrediction,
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
        return
      }

      const [first, second, third] = result.topCandidates
      setPrediction({
        description: `${first.digit}일 가능성이 가장 높습니다. 아래에서 다른 후보도 확인해보세요.`,
        featuredLabel: first.digit,
        featuredScore: `${(first.score * 100).toFixed(1)}%`,
        items: [first, second, third].map((candidate) => ({
          label: candidate.digit,
          score: `${(candidate.score * 100).toFixed(1)}%`,
        })),
        status: 'success',
        statusLabel: '예측 완료',
      })
    } catch {
      setPrediction({
        ...defaultPrediction,
        description: '예측 중 문제가 발생했습니다. 다시 시도해주세요.',
        status: 'error',
        statusLabel: '예측 실패',
      })
    } finally {
      setIsPredicting(false)
    }
  }

  return (
    <section className="modal-9slice mnist-layout">
      <div className="label-header">
        <div className="lh-left" />
        <div className="lh-mid">MNIST 숫자 학습소</div>
        <div className="lh-right" />
      </div>

      <div className="mnist-hero">
        <div>
          <h1 className="mnist-title">손글씨 숫자를 그리고 결과를 확인해보세요.</h1>
        </div>
        <p className="mnist-description">
          직접 숫자를 그린 뒤 예측하기를 누르면, 가장 유력한 숫자와 후보 결과를 확인할 수 있습니다.
        </p>
      </div>

      <div className="mnist-board">
        <MnistDrawPanel
          guideSteps={guideSteps}
          isModelReady={isModelReady}
          isPredicting={isPredicting}
          onClear={handleClear}
          onDrawChange={setHasDrawing}
          onPredict={handlePredict}
        />

        <section className="mnist-side-column">
          <MnistResultPanel
            prediction={
              hasDrawing
                ? prediction
                : {
                    ...prediction,
                    description: '숫자를 그리면 예측 결과가 여기에 표시됩니다.',
                  }
            }
          />
          <MnistNotePanel />
        </section>
      </div>
    </section>
  )
}
