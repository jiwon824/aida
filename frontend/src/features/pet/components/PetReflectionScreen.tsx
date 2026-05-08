import { useState, type CSSProperties } from 'react'

import PetGuideCompanion from './PetGuideCompanion'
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

function getGuideText(accuracy: number, hasComparison: boolean) {
  if (hasComparison) {
    return '사진들이 움직이면 초록 마당과 빨간 마당이 어떻게 달라졌는지 바로 보여.'
  }

  if (accuracy >= 80) {
    return '초록 마당이 넓어 보이네. 그래도 어떤 사진에서 헷갈렸는지 빨간 마당도 꼭 같이 보자.'
  }

  if (accuracy >= 50) {
    return '초록과 빨강이 나뉘어 있어. AI가 잘 본 사진과 헷갈린 사진을 같이 찾으면 이유가 보여.'
  }

  return '빨간 마당이 꽤 넓어. AI가 동물보다 다른 힌트를 따라갔을 수 있으니 천천히 살펴보자.'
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

function makeResultTileStyle(
  result: PetReflectionResult,
  zoneIndex: number,
  zoneCount: number,
  zoneStart: number,
  zoneWidth: number,
  orderIndex: number,
  tileSize: number,
) {
  const maxRows = 3
  const gap = 2.2
  const pad = 3
  const columns = Math.max(1, Math.ceil((zoneCount || 1) / maxRows))
  const rows = Math.max(1, Math.min(maxRows, Math.ceil((zoneCount || 1) / columns)))
  const column = zoneIndex % columns
  const row = Math.floor(zoneIndex / columns)
  const gridWidth = columns * tileSize + (columns - 1) * gap
  const gridHeight = rows * tileSize + (rows - 1) * gap
  const left = zoneStart + Math.max(pad, (zoneWidth - gridWidth) / 2) + column * (tileSize + gap)
  const top = Math.max(pad, (100 - gridHeight) / 2) + row * (tileSize + gap)

  return {
    left: `${left}%`,
    top: `${top}%`,
    width: `${tileSize}%`,
    transitionDelay: `${orderIndex * 34}ms`,
    zIndex: result.correct ? 2 : 3,
  }
}

function buildTiles(results: PetReflectionResult[], correctPercent: number) {
  let okIndex = 0
  let ngIndex = 0
  const correctCount = results.filter((result) => result.correct).length
  const incorrectCount = results.length - correctCount
  const maxRows = 3
  const gap = 2.2
  const pad = 3
  const okColumns = Math.max(1, Math.ceil((correctCount || 1) / maxRows))
  const ngColumns = Math.max(1, Math.ceil((incorrectCount || 1) / maxRows))
  const okWidth = correctPercent
  const ngWidth = 100 - correctPercent
  const tileSize = Math.max(
    7.2,
    Math.min(
      13.2,
      (okWidth - pad * 2 - gap * (okColumns - 1)) / okColumns,
      (ngWidth - pad * 2 - gap * (ngColumns - 1)) / ngColumns,
      (100 - pad * 2 - gap * (maxRows - 1)) / maxRows,
    ),
  )

  return results.map((result, index) => {
    const zoneCount = result.correct ? correctCount : incorrectCount
    const zoneIndex = result.correct ? okIndex++ : ngIndex++
    const zoneStart = result.correct ? 0 : correctPercent
    const zoneWidth = result.correct ? correctPercent : 100 - correctPercent

    return {
      result,
      style: makeResultTileStyle(result, zoneIndex, zoneCount, zoneStart, zoneWidth, index, tileSize),
    }
  })
}

export default function PetReflectionScreen({
  stageLabel,
  accuracy,
  results,
  ctaLabel,
  onContinue,
  comparison,
  currentLabel,
}: PetReflectionScreenProps) {
  const [view, setView] = useState<'current' | 'comparison'>('current')
  const activeLabel = view === 'comparison' && comparison ? comparison.label : currentLabel
  const activeAccuracy = view === 'comparison' && comparison ? comparison.accuracy : accuracy
  const activeResults = view === 'comparison' && comparison ? comparison.results : results
  const correctCount = activeResults.filter((result) => result.correct).length
  const correctPercent = getZonePercent(correctCount, activeResults.length)
  const tiles = buildTiles(activeResults, correctPercent)

  return (
    <>
      <div className="pet-reflection-shell">
        <div className="pet-reflection-layout">
          <section className="pet-result-board" aria-label={`${activeLabel} 결과 지도`}>
            <div className="pet-result-map" style={{ '--pet-ok-width': `${correctPercent}%` } as CSSProperties}>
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
              <div className="pet-result-zone ok" aria-hidden="true" />
              <div className="pet-result-zone ng" aria-hidden="true" />
              {tiles.map(({ result, style }) => (
                <article
                  key={result.item.id || result.item.path || `${activeLabel}-${result.item.label}-${result.predicted}`}
                  className={`pet-result-tile ${result.correct ? 'ok' : 'ng'}`}
                  style={style}
                >
                  {result.item.path ? <img src={result.item.path} alt="" /> : <div className="pet-result-missing">사진</div>}
                </article>
              ))}
            </div>
          </section>

          <PetGuideCompanion
            tone={comparison ? 'blue' : 'green'}
            title={comparison ? '아이의 비교 노트' : '아이의 결과 노트'}
            message={getGuideText(activeAccuracy, Boolean(comparison))}
            detail="초록 마당과 빨간 마당의 넓이를 보면 결과가 한눈에 보여."
          />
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