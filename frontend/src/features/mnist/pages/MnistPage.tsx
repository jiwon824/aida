import './mnist.css'

import { useEffect, useState } from 'react'

import MnistDrawPanel from '@/features/mnist/components/MnistDrawPanel'
import MnistNotePanel from '@/features/mnist/components/MnistNotePanel'
import MnistResultPanel, {
  type MnistPredictionState,
} from '@/features/mnist/components/MnistResultPanel'
import { loadMnistModel, predictMnist } from '@/features/mnist/utils/mnistModel'

const defaultPrediction: MnistPredictionState = {
  description: '숫자를 그리면 AI가 예측 후보를 보여줍니다.',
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
  '마우스나 손가락으로 검은 선을 그려 손글씨 숫자를 입력해보세요.',
  '다시 쓰기 버튼으로 지운 뒤, 준비되면 AI 예측하기를 눌러보세요.',
  '이제 TF.js 모델로 실제 예측을 수행하며, 상위 후보 3개를 결과 패널에서 확인할 수 있습니다.',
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
          description: 'MNIST 모델을 불러오지 못했습니다. 모델 파일 경로를 확인해주세요.',
          status: 'error',
          statusLabel: '모델 오류',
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

    try {
      const result = await predictMnist(canvas)

      if (result.activePixelCount === 0) {
        setPrediction({
          ...defaultPrediction,
          description: '숫자를 먼저 그려보세요.',
          status: 'error',
          statusLabel: '입력이 필요함',
        })
        return
      }

      const [first, second, third] = result.topCandidates
      setPrediction({
        description: `28x28 변환 기준으로 활성 픽셀 ${result.activePixelCount}개가 감지되었고, ${first.digit}일 가능성이 가장 높습니다.`,
        featuredLabel: first.digit,
        featuredScore: `정확도 ${(first.score * 100).toFixed(1)}%`,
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
        description: '예측 중 문제가 발생했습니다. 모델 로딩 상태를 다시 확인해주세요.',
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
          <p className="mnist-eyebrow">HANDWRITING PLAYGROUND</p>
          <h1 className="mnist-title">손글씨 숫자를 그리고 AI의 예측을 확인해보세요.</h1>
        </div>
        <p className="mnist-description">
          AI팀 개발 테스트 흐름에 맞춰 버튼 그리드 대신 실제 드로잉 캔버스로 바꿨고,
          이제 TF.js 모델을 직접 불러와 예측 결과를 연결합니다.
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
                    description: '숫자를 그리면 AI가 예측 후보를 보여줍니다.',
                  }
            }
          />
          <MnistNotePanel />
        </section>
      </div>
    </section>
  )
}
