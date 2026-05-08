import { useState, type CSSProperties } from 'react'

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

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

function getZonePercent(correctCount: number, total: number) {
  if (total <= 0) return 50
  if (correctCount === 0) return 18
  if (correctCount === total) return 82
  return clamp((correctCount / total) * 100, 24, 76)
}

export default function PetReflectionScreen({
  stageLabel,
  results,
  ctaLabel,
  onContinue,
  comparison,
  currentLabel,
}: PetReflectionScreenProps) {
  const [view, setView] = useState<'current' | 'comparison'>('current')
  const activeLabel = view === 'comparison' && comparison ? comparison.label : currentLabel
  const activeResults = view === 'comparison' && comparison ? comparison.results : results
  const correctResults = activeResults.filter((result) => result.correct)
  const incorrectResults = activeResults.filter((result) => !result.correct)
  const correctCount = correctResults.length
  const correctPercent = getZonePercent(correctCount, activeResults.length)
  const incorrectPercent = 100 - correctPercent

  return (
    <>
      <div className="pet-reflection-shell">
        <div className="pet-reflection-layout">
          <section className="pet-result-board" aria-label={`${activeLabel} 결과 지도`}>
            <div
              className="pet-result-map"
              style={{
                '--pet-ok-width': `${correctPercent}%`,
              } as CSSProperties}
            >
              <span className="pet-stage-badge pet-result-stage-badge">{stageLabel}</span>
              {comparison ? (
                <button
                  type="button"
                  className="pet-compare-toggle"
                  onClick={() => setView((prev) => (prev === 'current' ? 'comparison' : 'current'))}
                  aria-label={view === 'current' ? '1차 결과 보기' : '2차 결과 보기'}
                >
                  {view === 'current' ? '1차' : '2차'}
                </button>
              ) : null}
              <div
                className="pet-result-zone ok"
                aria-label="맞힌 사진 구역"
                style={{ flexBasis: `${correctPercent}%` }}
              >
                {correctResults.map((result, index) => (
                  <article
                    key={result.item.id || result.item.path || `${activeLabel}-ok-${result.item.label}-${result.predicted}-${index}`}
                    className="pet-result-tile ok"
                    style={{ transitionDelay: `${index * 34}ms` }}
                  >
                    {result.item.path ? <img src={result.item.path} alt="" /> : <div className="pet-result-missing">사진</div>}
                  </article>
                ))}
              </div>
              <div
                className="pet-result-zone ng"
                aria-label="헷갈린 사진 구역"
                style={{ flexBasis: `${incorrectPercent}%` }}
              >
                {incorrectResults.map((result, index) => (
                  <article
                    key={result.item.id || result.item.path || `${activeLabel}-ng-${result.item.label}-${result.predicted}-${index}`}
                    className="pet-result-tile ng"
                    style={{ transitionDelay: `${(correctResults.length + index) * 34}ms` }}
                  >
                    {result.item.path ? <img src={result.item.path} alt="" /> : <div className="pet-result-missing">사진</div>}
                  </article>
                ))}
              </div>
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