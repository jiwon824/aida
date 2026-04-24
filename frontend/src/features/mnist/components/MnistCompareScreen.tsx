/**
 * MNIST 최종 비교 화면
 *
 * 1차 학습과 2차 학습의 결과를 비교하여 AI 모델의 성장을 보여줍니다.
 *
 * 사용처: ⑨ 최종 결과 비교
 */

import type { MnistTrainSummary } from '@/features/mnist/types'

type MnistCompareScreenProps = {
  round1Summary: MnistTrainSummary | null
  round2Summary: MnistTrainSummary | null
  onFinish: () => void
}

export default function MnistCompareScreen({
  round1Summary,
  round2Summary,
  onFinish,
}: MnistCompareScreenProps) {
  const r1Acc = round1Summary ? (round1Summary.finalAccuracy * 100).toFixed(1) : '0.0'
  const r2Acc = round2Summary ? (round2Summary.finalAccuracy * 100).toFixed(1) : '0.0'

  const r1Samples = round1Summary ? round1Summary.sampleCount : 0
  const r2Samples = round2Summary ? round2Summary.sampleCount : 0

  return (
    <div className="mnist-center-screen">
      <div className="mnist-panel mnist-compare-panel">
        <h2>📊 최종 결과 비교</h2>
        
        <p className="mnist-insight-body">
          여러분이 모아준 데이터 덕분에 AI가 이렇게 똑똑해졌어요!
        </p>

        <div className="mnist-compare-boxes">
          <div className="mnist-compare-box">
            <h3>1차 학습</h3>
            <div className="mnist-compare-stat">
              <span className="mnist-stat-label">학습 데이터</span>
              <span className="mnist-stat-value">{r1Samples}장</span>
            </div>
            <div className="mnist-compare-stat">
              <span className="mnist-stat-label">모델 똑똑함(정확도)</span>
              <span className="mnist-stat-value highlight">{r1Acc}%</span>
            </div>
          </div>

          <div className="mnist-compare-arrow">➡️</div>

          <div className="mnist-compare-box round2">
            <h3>2차 학습</h3>
            <div className="mnist-compare-stat">
              <span className="mnist-stat-label">학습 데이터</span>
              <span className="mnist-stat-value">{r2Samples}장</span>
            </div>
            <div className="mnist-compare-stat">
              <span className="mnist-stat-label">모델 똑똑함(정확도)</span>
              <span className="mnist-stat-value highlight">{r2Acc}%</span>
            </div>
          </div>
        </div>

        <div className="mnist-note-card">
          <p>
            데이터가 많아지고, 다양한 스타일의 글씨를 배울수록 AI는 <strong>더 똑똑해지고 실수도 줄어듭니다.</strong><br />
            이처럼 AI는 우리가 어떤 데이터를 주느냐에 따라 능력이 크게 달라져요!
          </p>
        </div>

        <button
          type="button"
          className="btn-confirm mnist-next-button"
          onClick={onFinish}
        >
          실험 완료하기 🌟
        </button>
      </div>
    </div>
  )
}
