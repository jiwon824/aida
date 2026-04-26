type MnistModeSelectScreenProps = {
  tutorialCompleted: boolean
  onStartTutorial: () => void
  onRestartTutorial: () => void
  onStartChallenge: () => void
  onLockedChallenge: () => void
}

export default function MnistModeSelectScreen({
  tutorialCompleted,
  onStartTutorial,
  onRestartTutorial,
  onStartChallenge,
  onLockedChallenge,
}: MnistModeSelectScreenProps) {
  const challengeLocked = !tutorialCompleted

  return (
    <div className="mnist-center-screen">
      <div className="mnist-mode-panel">
        <div className="mnist-mode-head">
          <h2>MNIST 숫자 학습소</h2>
          <p>AI가 내 손글씨를 어떻게 배우는지 단계별로 확인해요.</p>
        </div>

        <div className="mnist-mode-grid">
          <button
            type="button"
            className="mnist-mode-card"
            onClick={tutorialCompleted ? onRestartTutorial : onStartTutorial}
          >
            <span className="mnist-mode-tag">처음 배우기</span>
            <strong>AI가 틀리는 이유 알아보기</strong>
            <p>숫자를 그려보고, 데이터를 모아 AI가 어떻게 달라지는지 확인해요.</p>
          </button>

          <button
            type="button"
            className={`mnist-mode-card${challengeLocked ? ' locked' : ''}`}
            onClick={challengeLocked ? onLockedChallenge : onStartChallenge}
            aria-disabled={challengeLocked}
          >
            <span className="mnist-mode-tag">도전하기</span>
            <strong>{challengeLocked ? '잠겨 있어요' : '정확도 높이기'}</strong>
            <p>
              {challengeLocked
                ? '처음 배우기를 끝내면 도전 모드가 열려요.'
                : '손글씨를 더 모으고 다시 학습시키며 정확도를 올려요.'}
            </p>
          </button>
        </div>
      </div>
    </div>
  )
}
