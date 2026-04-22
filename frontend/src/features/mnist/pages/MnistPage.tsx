import './mnist.css'

import { useState } from 'react'

import MnistDrawPanel from '@/features/mnist/components/MnistDrawPanel'
import MnistNotePanel from '@/features/mnist/components/MnistNotePanel'
import MnistResultPanel, {
  type MnistPredictionState,
} from '@/features/mnist/components/MnistResultPanel'

const BOARD_SIZE = 28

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
  '왼쪽 그리기 판에서 픽셀을 눌러 숫자 모양을 만들어보세요.',
  '다시 쓰기 버튼으로 지운 뒤, 준비되면 AI 예측하기를 눌러보세요.',
  '오른쪽 패널에서 가장 유력한 숫자와 후보를 확인할 수 있습니다.',
]

function createEmptyBoard() {
  return Array.from({ length: BOARD_SIZE }, () => Array.from({ length: BOARD_SIZE }, () => false))
}

function buildMockPrediction(board: boolean[][]): MnistPredictionState {
  const activeCount = board.flat().filter(Boolean).length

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
    description: `현재 입력 픽셀 ${activeCount}개를 기준으로 ${topDigit}일 가능성이 가장 높다고 판단했어요.`,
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

export default function MnistPage() {
  const [board, setBoard] = useState<boolean[][]>(() => createEmptyBoard())
  const [prediction, setPrediction] = useState<MnistPredictionState>(defaultPrediction)

  const handlePaint = (rowIndex: number, columnIndex: number) => {
    setBoard((currentBoard) =>
      currentBoard.map((row, currentRowIndex) =>
        row.map((cell, currentColumnIndex) =>
          currentRowIndex === rowIndex && currentColumnIndex === columnIndex ? true : cell,
        ),
      ),
    )
  }

  const handleClear = () => {
    setBoard(createEmptyBoard())
    setPrediction(defaultPrediction)
  }

  const handlePredict = () => {
    setPrediction(buildMockPrediction(board))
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
          이제 실제 입력 뼈대를 붙여서 숫자를 그릴 수 있습니다. 예측 결과는 아직 mock 로직이지만,
          다음 단계에서 실제 모델이나 API 연동으로 이어붙일 수 있게 상태 구조를 먼저 정리했습니다.
        </p>
      </div>

      <div className="mnist-board">
        <MnistDrawPanel
          board={board}
          guideSteps={guideSteps}
          onClear={handleClear}
          onPaint={handlePaint}
          onPredict={handlePredict}
        />

        <section className="mnist-side-column">
          <MnistResultPanel prediction={prediction} />
          <MnistNotePanel />
        </section>
      </div>
    </section>
  )
}
