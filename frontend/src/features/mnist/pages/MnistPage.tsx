import './mnist.css'

import { useState } from 'react'

import MnistDrawPanel from '@/features/mnist/components/MnistDrawPanel'
import MnistNotePanel from '@/features/mnist/components/MnistNotePanel'
import MnistResultPanel, {
  type MnistPredictionState,
} from '@/features/mnist/components/MnistResultPanel'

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
  '현재는 mock 예측이지만, 다음 단계에서 TF.js 또는 API 예측으로 교체할 수 있습니다.',
]

function buildMockPrediction(activeCount: number): MnistPredictionState {
  if (activeCount === 0) {
    return {
      ...defaultPrediction,
      description: '숫자를 먼저 그려보세요.',
      status: 'error',
      statusLabel: '입력이 필요함',
    }
  }

  const topDigit = String(activeCount % 10)
  const topScore = 70 + (activeCount % 23)
  const nextDigit = String((activeCount + 3) % 10)
  const thirdDigit = String((activeCount + 8) % 10)

  return {
    description: `28x28 변환 기준으로 활성 픽셀 ${activeCount}개가 감지되어 ${topDigit}일 가능성이 가장 높다고 판단했어요.`,
    featuredLabel: topDigit,
    featuredScore: `정확도 ${topScore}%`,
    items: [
      { label: topDigit, score: `${topScore}%` },
      { label: nextDigit, score: `${topScore - 9}%` },
      { label: thirdDigit, score: `${topScore - 15}%` },
    ],
    status: 'success',
    statusLabel: '예측 완료',
  }
}

function countActivePixels(canvas: HTMLCanvasElement) {
  const sampleCanvas = document.createElement('canvas')
  sampleCanvas.width = 28
  sampleCanvas.height = 28

  const context = sampleCanvas.getContext('2d')
  if (!context) {
    return 0
  }

  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, 28, 28)
  context.drawImage(canvas, 0, 0, 28, 28)

  const { data } = context.getImageData(0, 0, 28, 28)
  let activeCount = 0

  for (let index = 0; index < data.length; index += 4) {
    const brightness = (data[index] + data[index + 1] + data[index + 2]) / 3
    if (brightness < 245) {
      activeCount += 1
    }
  }

  return activeCount
}

export default function MnistPage() {
  const [hasDrawing, setHasDrawing] = useState(false)
  const [prediction, setPrediction] = useState<MnistPredictionState>(defaultPrediction)

  const handleClear = () => {
    setHasDrawing(false)
    setPrediction(defaultPrediction)
  }

  const handlePredict = (canvas: HTMLCanvasElement) => {
    const activeCount = countActivePixels(canvas)
    setPrediction(buildMockPrediction(activeCount))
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
          AI팀 개발 테스트 흐름에 맞춰 버튼 그리드 대신 실제 드로잉 캔버스로 바꿨습니다.
          다음 단계에서는 이 캔버스를 그대로 28x28 입력으로 변환해 TF.js 예측에 연결하면 됩니다.
        </p>
      </div>

      <div className="mnist-board">
        <MnistDrawPanel
          guideSteps={guideSteps}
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
