import './mnist.css'

import MnistDrawPanel from '@/features/mnist/components/MnistDrawPanel'
import MnistNotePanel from '@/features/mnist/components/MnistNotePanel'
import MnistResultPanel from '@/features/mnist/components/MnistResultPanel'

const predictionItems = [
  { label: '7', score: '82%' },
  { label: '1', score: '11%' },
  { label: '9', score: '4%' },
]

const guideSteps = [
  '왼쪽 그리기 판에 숫자를 천천히 적어보세요.',
  '지우기 버튼으로 다시 쓰고, 준비되면 AI 예측을 눌러보세요.',
  '오른쪽 패널에서 가장 유력한 숫자와 후보를 확인할 수 있습니다.',
]

export default function MnistPage() {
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
          먼저 화면 흐름과 정보 구조를 맞춘 기본 퍼블리싱 단계입니다. 실제 캔버스 입력과 예측 연동은
          다음 커밋에서 이어서 붙일 수 있게 자리만 정리했습니다.
        </p>
      </div>

      <div className="mnist-board">
        <MnistDrawPanel guideSteps={guideSteps} />

        <section className="mnist-side-column">
          <MnistResultPanel predictionItems={predictionItems} />
          <MnistNotePanel />
        </section>
      </div>
    </section>
  )
}
