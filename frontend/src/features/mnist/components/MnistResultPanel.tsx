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
  featuredLabelText?: string
  prediction: MnistPredictionState
  title?: string
}

export default function MnistResultPanel({
  featuredLabelText = '가장 유력한 숫자',
  prediction,
  title = '예측 결과',
}: MnistResultPanelProps) {
  return (
    <article className="mnist-panel mnist-result-panel">
      <div className="mnist-panel-head">
        <div>
          <h2>{title}</h2>
        </div>
        <span className={`mnist-status ${prediction.status}`}>{prediction.statusLabel}</span>
      </div>

      <div className="mnist-highlight-card">
        <p className="mnist-highlight-label">{featuredLabelText}</p>
        <div className="mnist-highlight-main">
          <strong>{prediction.featuredLabel}</strong>
          <span>{prediction.featuredScore}</span>
        </div>
        <p className="mnist-highlight-copy">{prediction.description}</p>
      </div>

      <div className="mnist-ranking">
        {prediction.items.map((item, index) => (
          <div key={`${item.label}-${index}`} className="mnist-rank-item">
            <span className="mnist-rank-order">{index + 1}순위</span>
            <strong className="mnist-rank-digit">{item.label}</strong>
            <span className="mnist-rank-score">{item.score}</span>
          </div>
        ))}
      </div>
    </article>
  )
}
