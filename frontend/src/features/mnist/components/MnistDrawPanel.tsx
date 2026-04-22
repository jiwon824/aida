type MnistDrawPanelProps = {
  guideSteps: string[]
}

export default function MnistDrawPanel({ guideSteps }: MnistDrawPanelProps) {
  return (
    <section className="mnist-panel mnist-draw-panel">
      <div className="mnist-panel-head">
        <div>
          <p className="mnist-panel-kicker">DRAW BOARD</p>
          <h2>숫자 그리기</h2>
        </div>
        <span className="mnist-badge">28 x 28 입력 예정</span>
      </div>

      <div className="mnist-canvas-shell" aria-hidden="true">
        <div className="mnist-canvas-grid" />
        <div className="mnist-canvas-placeholder">
          <span className="mnist-canvas-digit">7</span>
          <span>캔버스 연결 전</span>
        </div>
      </div>

      <div className="mnist-action-row">
        <button type="button" className="btn-confirm blue mnist-action-button">
          다시 쓰기
        </button>
        <button type="button" className="btn-confirm mnist-action-button">
          AI 예측하기
        </button>
      </div>

      <div className="mnist-tip-box">
        <p className="mnist-tip-title">플레이 팁</p>
        <ul className="mnist-tip-list">
          {guideSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
