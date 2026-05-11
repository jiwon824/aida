import type { MnistTrainingStateResponse } from '@/api/mnist'

type MnistModeSelectScreenProps = {
  tutorialCompleted: boolean
  trainingState: MnistTrainingStateResponse | null
  isTrainingStateLoading: boolean
  onStartTutorial: () => void
  onRestartTutorial: () => void
  onStartChallenge: () => void
  onLockedChallenge: () => void
  onStartGame: () => void
  onLockedGame: () => void
}

function formatAccuracy(accuracy: number | null | undefined) {
  if (accuracy === null || accuracy === undefined) {
    return '-'
  }

  return `${(accuracy * 100).toFixed(1)}%`
}

export default function MnistModeSelectScreen({
  tutorialCompleted,
  trainingState,
  isTrainingStateLoading,
  onStartTutorial,
  onRestartTutorial,
  onStartChallenge,
  onLockedChallenge,
  onStartGame,
  onLockedGame,
}: MnistModeSelectScreenProps) {
  const challengeLocked = !tutorialCompleted
  const gameLocked = !tutorialCompleted

  return (
    <div className="mnist-center-screen">
      <div className="mnist-mode-panel">
        <div className="mnist-mode-head">
          <h2>MNIST 숫자 학습소</h2>
          <p>AI가 숫자를 어떻게 배우고, 데이터에 따라 판단이 어떻게 달라지는지 확인해 보세요.</p>
        </div>

        <div className="mnist-mode-grid">
          <button
            type="button"
            className="mnist-mode-card"
            onClick={tutorialCompleted ? onRestartTutorial : onStartTutorial}
          >
            <span className="mnist-mode-tag">처음 배우기</span>
            <strong>AI가 숫자를 배우는 과정을 따라가기</strong>
            <p>숫자를 그려 보고, 데이터를 모으고, 학습 전후 결과를 비교하면서 AI가 처음부터 정답을 아는 것은 아니라는 점을 배워요.</p>
          </button>

          <button
            type="button"
            className={`mnist-mode-card${challengeLocked ? ' locked' : ''}`}
            onClick={challengeLocked ? onLockedChallenge : onStartChallenge}
            aria-disabled={challengeLocked}
          >
            <span className="mnist-mode-tag">도전 모드</span>
            <strong>{challengeLocked ? '아직 열리지 않았어요' : '최고 정확도에 도전하기'}</strong>
            <p>
              {challengeLocked
                ? '처음 배우기를 끝내면 도전 모드에서 직접 정확도를 높여 볼 수 있어요.'
                : '손글씨 데이터를 더 모으고 다시 학습시켜 테스트셋 정확도가 어떻게 달라지는지 비교해요.'}
            </p>
            {!challengeLocked && (
              <div className="mnist-mode-stats" aria-label="MNIST 학습 상태">
                <span className="mnist-mode-stat">
                  <small>저장된 손글씨</small>
                  <b>{isTrainingStateLoading ? '-' : `${trainingState?.imageCount ?? 0}장`}</b>
                </span>
                <span className="mnist-mode-stat">
                  <small>최고 정확도</small>
                  <b>{isTrainingStateLoading ? '-' : formatAccuracy(trainingState?.bestAccuracy)}</b>
                </span>
              </div>
            )}
          </button>

          <button
            type="button"
            className={`mnist-mode-card${gameLocked ? ' locked' : ''}`}
            onClick={gameLocked ? onLockedGame : onStartGame}
            aria-disabled={gameLocked}
          >
            <span className="mnist-mode-tag">게임 모드</span>
            <strong>{gameLocked ? '아직 열리지 않았어요' : '산성비 게임 즐기기'}</strong>
            <p>
              {gameLocked
                ? '처음 배우기를 끝내면 산성비 게임으로 내 AI를 시험해 볼 수 있어요.'
                : '하늘에서 떨어지는 숫자를 손글씨로 그려서 내가 학습시킨 AI가 인식하면 비가 사라져요.'}
            </p>
          </button>
        </div>
      </div>
    </div>
  )
}
