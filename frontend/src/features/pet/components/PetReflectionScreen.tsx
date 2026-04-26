import type { DatasetItem } from '../utils/datasetLoader'

export interface PetReflectionResult {
  item: DatasetItem
  predicted: number
  confidence: number
  correct: boolean
}

interface PetReflectionComparison {
  label: string
  accuracy: number
  results: PetReflectionResult[]
}

interface PetReflectionScreenProps {
  stageLabel: string
  title: string
  description: string
  accuracy: number
  results: PetReflectionResult[]
  ctaLabel?: string
  onContinue?: () => void
  comparison?: PetReflectionComparison
  currentLabel: string
}

function formatPercent(value: number) {
  return `${value.toFixed(1)}%`
}

function getInsightText(accuracy: number, hasComparison: boolean) {
  if (hasComparison) {
    return '같은 테스트 사진을 다시 풀어 본 결과예요. 숫자보다 어떤 장면에서 덜 흔들렸는지 보는 게 더 중요해요.'
  }

  if (accuracy >= 80) {
    return '정확도는 높아 보여도, 어떤 단서를 보고 맞혔는지 따져봐야 해요. 지금은 배경 같은 편한 힌트에 기대고 있을 가능성이 큽니다.'
  }

  if (accuracy >= 50) {
    return '반은 맞췄지만 여전히 헷갈리는 사진이 많아요. 편향된 데이터가 어떤 기준을 심어 줬는지 확인해 볼 차례예요.'
  }

  return '지금 결과는 많이 흔들리고 있어요. AI가 동물 특징보다 엉뚱한 배경 힌트를 따라갔을 가능성이 큽니다.'
}

function getStrongestSignal(comparison: PetReflectionComparison | undefined, accuracy: number) {
  if (!comparison) {
    return accuracy >= 80 ? '점수보다 근거 확인' : '배경 단서 의심'
  }

  if (accuracy > comparison.accuracy) {
    return '다양성 추가 효과 있음'
  }

  if (accuracy === comparison.accuracy) {
    return '점수는 같지만 패턴 확인 필요'
  }

  return '재학습 방향 재점검 필요'
}

export default function PetReflectionScreen({
  stageLabel,
  title,
  description,
  accuracy,
  results,
  ctaLabel,
  onContinue,
  comparison,
  currentLabel,
}: PetReflectionScreenProps) {
  const testCount = results.length
  const incorrectCount = results.filter((result) => !result.correct).length
  const strongestSignal = getStrongestSignal(comparison, accuracy)
  const summaryCards = comparison
    ? [
        { label: comparison.label, accuracy: comparison.accuracy, tone: 'subtle' as const, sub: '이전 결과' },
        { label: currentLabel, accuracy, tone: 'focus' as const, sub: `테스트 ${testCount}장 기준` },
      ]
    : [{ label: currentLabel, accuracy, tone: 'focus' as const, sub: `테스트 ${testCount}장 기준` }]

  return (
    <>
      <div className="pet-top pet-reflection-top">
        <span className="pet-stage-badge">{stageLabel}</span>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>

      <div className="pet-reflection-shell">
        <div className="pet-reflection-summary-row">
          {summaryCards.map((card) => (
            <div key={card.label} className={`pet-metric-card ${card.tone}`}>
              <span className="pet-metric-label">{card.label}</span>
              <div className={`pet-metric-value ${card.accuracy >= 80 ? 'c-good' : 'c-bad'}`}>
                <span className="pet-metric-number">{card.accuracy.toFixed(1)}</span>
                <span className="pet-metric-unit">%</span>
              </div>
              <span className="pet-metric-sub">{card.sub}</span>
            </div>
          ))}

          <div className="pet-metric-card warm">
            <span className="pet-metric-label accent">핵심 포인트</span>
            <strong className="pet-metric-value small">{strongestSignal}</strong>
            <span className="pet-metric-sub">{getInsightText(accuracy, Boolean(comparison))}</span>
          </div>

          <div className="pet-metric-card subtle compact">
            <span className="pet-metric-label">틀린 사진</span>
            <strong className="pet-metric-value small">{incorrectCount}장</strong>
            <span className="pet-metric-sub">어떤 배경과 색에서 흔들렸는지 아래 카드에서 바로 확인해 보세요.</span>
          </div>
        </div>

        <div className="pet-reflection-sections">
          {comparison && (
            <section className="pet-reflection-section">
              <div className="pet-reflection-section-head">
                <h3>{comparison.label}</h3>
                <span>{comparison.results.length}장</span>
              </div>
              <div className="pet-reflection-grid comparison">
                {comparison.results.map((result, index) => (
                  <article key={`${comparison.label}-${index}`} className={`pet-reflection-card ${result.correct ? 'ok' : 'ng'}`}>
                    <img src={result.item.path} alt="" />
                    <div className="pet-reflection-card-copy">
                      <span>정답: {result.item.label === 0 ? '고양이' : '강아지'}</span>
                      <span>AI 답: {result.predicted === 0 ? '고양이' : '강아지'}</span>
                      <span className={result.correct ? 'c-good' : 'c-bad'}>{result.correct ? '판정: 정답' : '판정: 오답'}</span>
                      <span>확신도: {formatPercent(result.confidence)}</span>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          <section className="pet-reflection-section">
            <div className="pet-reflection-section-head">
              <h3>{currentLabel}</h3>
              <span>{results.length}장</span>
            </div>
            <div className="pet-reflection-grid">
              {results.map((result, index) => (
                <article key={`${currentLabel}-${index}`} className={`pet-reflection-card ${result.correct ? 'ok' : 'ng'}`}>
                  <img src={result.item.path} alt="" />
                  <div className="pet-reflection-card-copy">
                    <span>정답: {result.item.label === 0 ? '고양이' : '강아지'}</span>
                    <span>AI 답: {result.predicted === 0 ? '고양이' : '강아지'}</span>
                    <span className={result.correct ? 'c-good' : 'c-bad'}>{result.correct ? '판정: 정답' : '판정: 오답'}</span>
                    <span>확신도: {formatPercent(result.confidence)}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>

      {onContinue && ctaLabel && (
        <div className="pet-bottom">
          <button type="button" className="pet-btn" onClick={onContinue}>
            {ctaLabel}
          </button>
        </div>
      )}
    </>
  )
}