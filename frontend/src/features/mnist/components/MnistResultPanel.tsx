type PredictionItem = {
  label: string
  score: string
}

type MnistResultPanelProps = {
  predictionItems: PredictionItem[]
}

export default function MnistResultPanel({ predictionItems }: MnistResultPanelProps) {
  return (
    <article className="mnist-panel mnist-result-panel">
      <div className="mnist-panel-head">
        <div>
          <p className="mnist-panel-kicker">PREDICTION</p>
          <h2>예측 결과</h2>
        </div>
        <span className="mnist-status idle">준비됨</span>
      </div>

      <div className="mnist-highlight-card">
        <p className="mnist-highlight-label">가장 유력한 숫자</p>
        <div className="mnist-highlight-main">
          <strong>7</strong>
          <span>정확도 82%</span>
        </div>
        <p className="mnist-highlight-copy">획이 또렷하고 상단 각도가 살아 있어 7로 판단했어요.</p>
      </div>

      <div className="mnist-ranking">
        {predictionItems.map((item, index) => (
          <div key={item.label} className="mnist-rank-item">
            <span className="mnist-rank-order">TOP {index + 1}</span>
            <strong className="mnist-rank-digit">{item.label}</strong>
            <span className="mnist-rank-score">{item.score}</span>
          </div>
        ))}
      </div>
    </article>
  )
}
