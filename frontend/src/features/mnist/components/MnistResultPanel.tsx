type PredictionItem = {
  label: string
  score: string
}

export type MnistPredictionState = {
  description: string
  featuredLabel: string
  featuredScore: string
  items: PredictionItem[]
  status: 'idle' | 'loading' | 'error' | 'success'
  statusLabel: string
}

type MnistResultPanelProps = {
  prediction: MnistPredictionState
}

export default function MnistResultPanel({ prediction }: MnistResultPanelProps) {
  return (
    <article className="mnist-panel mnist-result-panel">
      <div className="mnist-panel-head">
        <div>
          <p className="mnist-panel-kicker">PREDICTION</p>
          <h2>예측 결과</h2>
        </div>
        <span className={`mnist-status ${prediction.status}`}>{prediction.statusLabel}</span>
      </div>

      <div className="mnist-highlight-card">
        <p className="mnist-highlight-label">가장 유력한 숫자</p>
        <div className="mnist-highlight-main">
          <strong>{prediction.featuredLabel}</strong>
          <span>{prediction.featuredScore}</span>
        </div>
        <p className="mnist-highlight-copy">{prediction.description}</p>
      </div>

      <div className="mnist-ranking">
        {prediction.items.map((item, index) => (
          <div key={`${item.label}-${index}`} className="mnist-rank-item">
            <span className="mnist-rank-order">TOP {index + 1}</span>
            <strong className="mnist-rank-digit">{item.label}</strong>
            <span className="mnist-rank-score">{item.score}</span>
          </div>
        ))}
      </div>
    </article>
  )
}
