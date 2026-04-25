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

function formatAcc(value: number | undefined) {
  return value !== undefined ? `${(value * 100).toFixed(1)}%` : '—'
}

export default function MnistCompareScreen({
  round1Summary,
  round2Summary,
  onFinish,
}: MnistCompareScreenProps) {
  const r1Val = round1Summary?.valAccuracy
  const r2Val = round2Summary?.valAccuracy
  const r1Samples = round1Summary?.sampleCount ?? 0
  const r2Samples = round2Summary?.sampleCount ?? 0

  const improved =
    r1Val !== undefined && r2Val !== undefined && r2Val > r1Val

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
              <span className="mnist-stat-label">새 숫자 인식률</span>
              <span className="mnist-stat-value highlight">{formatAcc(r1Val)}</span>
            </div>
          </div>

          <div className="mnist-compare-arrow">{improved ? '🚀' : '➡️'}</div>

          <div className="mnist-compare-box round2">
            <h3>2차 학습</h3>
            <div className="mnist-compare-stat">
              <span className="mnist-stat-label">학습 데이터</span>
              <span className="mnist-stat-value">{r2Samples}장</span>
            </div>
            <div className="mnist-compare-stat">
              <span className="mnist-stat-label">새 숫자 인식률</span>
              <span className="mnist-stat-value highlight">{formatAcc(r2Val)}</span>
            </div>
          </div>
        </div>

        <div className="mnist-note-card">
          <p>
            <strong>새 숫자 인식률</strong>이란? AI가 학습에 쓰지 않은 새로운 손글씨를 얼마나 맞히는지예요.<br />
            {improved
              ? '데이터가 많아질수록, 더 다양하게 쓸수록 AI는 낯선 글씨도 잘 알아봐요! 🎉'
              : '데이터가 많아지고, 다양한 스타일의 글씨를 배울수록 AI는 더 똑똑해져요!'}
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
