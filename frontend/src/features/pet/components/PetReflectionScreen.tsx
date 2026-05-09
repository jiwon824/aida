import { useEffect, useState, type CSSProperties } from 'react'

import type { DatasetItem } from '../utils/datasetLoader'
import speechBubbleImage from '@/assets/images/story/pet/speech-bubble.png'
import speechBubbleBotImage from '@/assets/images/story/pet/speech-bubble-bot.png'
import aiIdle5Image from '@/assets/sprites/characters/ai/ai-idle-5.webp'
import shelterBotImage from '@/assets/images/story/pet/botwihtpet3.png'
import petLearnSemiTitleImage from '@/assets/images/story/pet/pet-learn-semi-title.png'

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
  title,
  results,
  ctaLabel,
  onContinue,
  comparison,
  currentLabel,
}: PetReflectionScreenProps) {
  const [view, setView] = useState<'current' | 'comparison'>('current')
  const [dialogStep, setDialogStep] = useState<0 | 1>(0)
  const activeLabel = view === 'comparison' && comparison ? comparison.label : currentLabel
  const activeResults = view === 'comparison' && comparison ? comparison.results : results
  const correctResults = activeResults.filter((result) => result.correct)
  const incorrectResults = activeResults.filter((result) => !result.correct)
  const correctCount = correctResults.length
  const incorrectCount = incorrectResults.length
  const correctPercent = getZonePercent(correctCount, activeResults.length)
  const incorrectPercent = 100 - correctPercent
  const isBotTurn = dialogStep === 0
  const botLine =
    stageLabel === '1차 결과'
      ? '내가 먼저 결과를 정리했어요. 다음에 다람쥐가 자세히 알려줄게요.'
      : '이번에는 훨씬 좋아졌어요! 다음에 다람쥐가 핵심을 정리해줄게요.'
  const squirrelLine =
    stageLabel === '1차 결과'
      ? '색깔이나 배경에 너무 끌려서 헷갈린 친구들이 있었어요.'
      : '다양한 사진을 보고 나니 동물 특징을 더 잘 구분하게 되었어요!'

  const handleNext = () => {
    if (dialogStep === 0) {
      setDialogStep(1)
      return
    }
    onContinue?.()
  }

  useEffect(() => {
    if (!onContinue || !ctaLabel) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space') return

      const target = event.target as HTMLElement | null
      const tagName = target?.tagName
      if (tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT' || target?.isContentEditable) return

      event.preventDefault()
      handleNext()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [ctaLabel, dialogStep, onContinue])

  return (
    <>
      <div className="pet-reflection-shell pet-reflection-scene-shell">
        <div className="pet-reflection-scene-card" aria-label={`${activeLabel} 결과 지도`}>
          <header className="pet-reflection-scene-header">
            <img src={petLearnSemiTitleImage} alt="" aria-hidden className="pet-reflection-scene-title-bg" />
            <h2>{title}</h2>
            {comparison ? (
              <button
                type="button"
                className="pet-reflection-scene-toggle"
                onClick={() => setView((prev) => (prev === 'current' ? 'comparison' : 'current'))}
                aria-label={view === 'current' ? '1차 결과 보기' : '2차 결과 보기'}
              >
                {view === 'current' ? '1차' : '2차'}
              </button>
            ) : null}
          </header>

          <section className="pet-reflection-scene-board" style={{ '--pet-ok-width': `${correctPercent}%` } as CSSProperties}>
            <article className="pet-reflection-scene-zone ok" style={{ flexBasis: `${correctPercent}%` }}>
              <p className="pet-reflection-scene-zone-title ok">
                <span className="dot" aria-hidden>◎</span>
                잘 알아본 친구들 <span className="count">{correctCount}</span>마리
              </p>
              <div className="pet-reflection-scene-grid" aria-label="맞춘 사진">
                {correctResults.map((result, index) => (
                  <figure
                    key={result.item.id || result.item.path || `${activeLabel}-ok-${result.item.label}-${result.predicted}-${index}`}
                    className="pet-reflection-scene-tile"
                  >
                    {result.item.path ? <img src={result.item.path} alt="" /> : <div className="pet-result-missing">사진</div>}
                  </figure>
                ))}
              </div>
            </article>

            <article className="pet-reflection-scene-zone ng" style={{ flexBasis: `${incorrectPercent}%` }}>
              <p className="pet-reflection-scene-zone-title ng">
                <span className="dot" aria-hidden>◎</span>
                헷갈린 친구들 <span className="count">{incorrectCount}</span>마리
              </p>
              <div className="pet-reflection-scene-grid" aria-label="틀린 사진">
                {incorrectResults.map((result, index) => (
                  <figure
                    key={result.item.id || result.item.path || `${activeLabel}-ng-${result.item.label}-${result.predicted}-${index}`}
                    className="pet-reflection-scene-tile"
                  >
                    {result.item.path ? <img src={result.item.path} alt="" /> : <div className="pet-result-missing">사진</div>}
                  </figure>
                ))}
              </div>
            </article>
          </section>

          <div className="pet-reflection-scene-comment-wrap">
            <img src={aiIdle5Image} alt="" aria-hidden className="pet-reflection-scene-comment-left" />
            <button
              type="button"
              className={`pet-reflection-scene-comment-bubble${isBotTurn ? ' is-bot-bubble' : ''}`}
              onClick={handleNext}
            >
              <img src={isBotTurn ? speechBubbleBotImage : speechBubbleImage} alt="" aria-hidden />
              <p>{isBotTurn ? botLine : squirrelLine}</p>
            </button>
            <img src={shelterBotImage} alt="" aria-hidden className="pet-reflection-scene-comment-right" />
          </div>
        </div>
      </div>

      {onContinue && ctaLabel && (
        <div className="pet-reflection-scene-next-wrap">
          <button type="button" className="pet-reflection-scene-next" onClick={handleNext}>
            {dialogStep === 0 ? '다음' : ctaLabel}
            <span aria-hidden> &gt;</span>
          </button>
        </div>
      )}
    </>
  )
}
