import type { MnistTrainRun } from '@/features/mnist/types'

type MnistChallengeResultScreenProps = {
  currentRun: MnistTrainRun
  previousBestRun: MnistTrainRun | null
  previousBestAccuracy?: number | null
  onRetry: () => void
  onFinish: () => void
}

function formatAccuracy(value: number | null | undefined) {
  return value === null || value === undefined ? '-' : `${(value * 100).toFixed(1)}%`
}

export default function MnistChallengeResultScreen({
  currentRun,
  previousBestRun,
  previousBestAccuracy,
  onRetry,
  onFinish,
}: MnistChallengeResultScreenProps) {
  const currentAccuracy = currentRun.testAccuracy
  const previousAccuracy = previousBestAccuracy ?? previousBestRun?.testAccuracy ?? null
  const diff =
    currentAccuracy !== null && previousAccuracy !== null
      ? currentAccuracy - previousAccuracy
      : null
  const improved = diff !== null && diff > 0

  return (
    <div className="mnist-center-screen">
      <div className="mnist-panel mnist-challenge-result-panel">
        <h2>도전 결과 비교</h2>

        <div className="mnist-challenge-result-grid">
          <div className="mnist-challenge-result-box">
            <span>이전 최고 정확도</span>
            <strong>{formatAccuracy(previousAccuracy)}</strong>
          </div>
          <div className="mnist-challenge-result-box highlight">
            <span>이번 정확도</span>
            <strong>{formatAccuracy(currentAccuracy)}</strong>
          </div>
          <div className={`mnist-challenge-result-box${improved ? ' improved' : ''}`}>
            <span>변화</span>
            <strong>
              {diff === null ? '-' : `${diff > 0 ? '+' : ''}${(diff * 100).toFixed(1)}%`}
            </strong>
          </div>
        </div>

        <div className="mnist-note-card">
          <p>
            {currentRun.sampleCount}장의 손글씨로 다시 학습했어요. 결과를 보고 더 필요한 숫자를 모아 다시 도전할 수 있어요.
          </p>
        </div>

        <div className="mnist-challenge-result-actions">
          <button type="button" className="btn-confirm blue mnist-next-button" onClick={onFinish}>
            그만하기
          </button>
          <button type="button" className="btn-confirm mnist-next-button" onClick={onRetry}>
            다시 도전하기
          </button>
        </div>
      </div>
    </div>
  )
}
