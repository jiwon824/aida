type MnistDrawPanelProps = {
  board: boolean[][]
  guideSteps: string[]
  onClear: () => void
  onPaint: (rowIndex: number, columnIndex: number) => void
  onPredict: () => void
}

export default function MnistDrawPanel({
  board,
  guideSteps,
  onClear,
  onPaint,
  onPredict,
}: MnistDrawPanelProps) {
  return (
    <section className="mnist-panel mnist-draw-panel">
      <div className="mnist-panel-head">
        <div>
          <p className="mnist-panel-kicker">DRAW BOARD</p>
          <h2>숫자 그리기</h2>
        </div>
        <span className="mnist-badge">28 x 28 입력 보드</span>
      </div>

      <div className="mnist-canvas-shell">
        <div className="mnist-canvas-grid mnist-pixel-board" role="grid" aria-label="숫자 그리기 판">
          {board.map((row, rowIndex) =>
            row.map((cell, columnIndex) => (
              <button
                key={`${rowIndex}-${columnIndex}`}
                type="button"
                role="gridcell"
                data-testid={`mnist-cell-${rowIndex}-${columnIndex}`}
                aria-label={`${rowIndex + 1}행 ${columnIndex + 1}열 픽셀`}
                aria-pressed={cell}
                className={`mnist-pixel-cell${cell ? ' active' : ''}`}
                onClick={() => onPaint(rowIndex, columnIndex)}
              />
            )),
          )}
        </div>
      </div>

      <div className="mnist-action-row">
        <button type="button" className="btn-confirm blue mnist-action-button" onClick={onClear}>
          다시 쓰기
        </button>
        <button type="button" className="btn-confirm mnist-action-button" onClick={onPredict}>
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
