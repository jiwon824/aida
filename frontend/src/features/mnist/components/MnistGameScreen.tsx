type MnistGameScreenProps = {
  onExit: () => void
}

export default function MnistGameScreen({ onExit }: MnistGameScreenProps) {
  return (
    <div className="mnist-game-screen">
      <header className="mnist-game-header">
        <h2>산성비 게임</h2>
        <p>하늘에서 떨어지는 숫자를 손글씨로 적어 AI가 인식하면 사라져요.</p>
      </header>

      <div className="mnist-game-stage">
        <div className="mnist-game-sky" aria-label="떨어지는 숫자 영역">
          <p className="mnist-game-placeholder">곧 숫자가 떨어집니다…</p>
        </div>

        <div className="mnist-game-controls">
          <div className="mnist-game-canvas-slot" aria-label="손글씨 입력">
            <p className="mnist-game-placeholder">손글씨 캔버스</p>
          </div>
          <div className="mnist-game-prediction-slot" aria-label="AI 인식 결과">
            <p className="mnist-game-placeholder">AI 인식 결과</p>
          </div>
        </div>
      </div>

      <button type="button" className="btn-confirm blue mnist-next-button" onClick={onExit}>
        모드 선택으로 돌아가기
      </button>
    </div>
  )
}
