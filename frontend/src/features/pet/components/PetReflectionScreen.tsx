import { useEffect, useMemo, useState, type CSSProperties } from 'react'

import type { DatasetItem } from '../utils/datasetLoader'
import speechBubbleImage from '@/assets/images/story/pet/speech-bubble.webp'
import speechBubbleBotImage from '@/assets/images/story/pet/speech-bubble-bot.webp'
import round1ButtonImage from '@/assets/images/story/pet/round1-button.webp'
import round2ButtonImage from '@/assets/images/story/pet/round2-button.webp'
import aiIdle5Image from '@/assets/sprites/characters/ai/ai-idle-5.webp'
import shelterBotImage from '@/assets/images/story/pet/botwihtpet3.webp'
import shelterBotRound2Image from '@/assets/images/story/pet/botwihtpet1.webp'
import petLearnSemiTitleImage from '@/assets/images/story/pet/pet-learn-semi-title.webp'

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
  dialogueLinesOverride?: Array<{ speaker: 'bot' | 'squirrel'; text: string }>
  leftCharacterImageSrc?: string
  rightCharacterImageSrc?: string
  leftCharacterAnimationFrames?: string[]
  leftCharacterScale?: number
  fallbackItems?: DatasetItem[]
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
  dialogueLinesOverride,
  leftCharacterImageSrc,
  rightCharacterImageSrc,
  leftCharacterAnimationFrames,
  leftCharacterScale,
  fallbackItems,
}: PetReflectionScreenProps) {
  const [view, setView] = useState<'current' | 'comparison'>('current')
  const [dialogStep, setDialogStep] = useState(0)
  const [leftFrameIndex, setLeftFrameIndex] = useState(0)
  const activeLabel = view === 'comparison' && comparison ? comparison.label : currentLabel
  const displayTitle = view === 'comparison' && comparison ? '첫번째 학습 결과' : title
  const activeResults = view === 'comparison' && comparison ? comparison.results : results
  const correctResults = activeResults.filter((result) => result.correct)
  const incorrectResults = activeResults.filter((result) => !result.correct)
  const correctCount = correctResults.length
  const incorrectCount = incorrectResults.length
  const correctPercent = getZonePercent(correctCount, activeResults.length)
  const incorrectPercent = 100 - correctPercent
  const isFirstResult = stageLabel === '1차 결과'
  const rightBotImage = rightCharacterImageSrc ?? (isFirstResult ? shelterBotImage : shelterBotRound2Image)
  const leftCharacterImage = leftCharacterImageSrc ?? aiIdle5Image
  const hasLeftAnimationFrames = Boolean(leftCharacterAnimationFrames && leftCharacterAnimationFrames.length > 0)
  const displayedLeftCharacterImage = hasLeftAnimationFrames
    ? leftCharacterAnimationFrames![leftFrameIndex % leftCharacterAnimationFrames!.length]
    : leftCharacterImage
  const botLine =
    isFirstResult
      ? '검정색 강아지랑 흰색 고양이가 헷갈려요 ㅠ_ㅠ'
      : '이제 훨씬 많이 알게됐어요! 고마워요'
  const squirrelLines = isFirstResult
    ? [
        '유치원 AI가 검은 고양이와 흰 강아지만 배웠잖아?',
        '그래서 색깔로 구분하려고 한 것 같아.',
        '이번엔 다른 모습의 친구들을 알려줘보자!',
      ]
    : [
        '상단의 버튼을 눌러서 결과를 비교해봐',
        '확실히 다양한 사진을 보고 나니까 더 잘 알아보게 됐어!',
        '하지만 처음 보는 친구는 아직 헷갈릴 수도 있어.',
        '그러니까 AI의 답을 참고 하면서도,\n마지막에는 우리가 한 번 더 확인해보자!',
      ]
  const defaultDialogueLines: Array<{ speaker: 'bot' | 'squirrel'; text: string }> = [
    { speaker: 'bot', text: botLine },
    ...squirrelLines.map((text) => ({ speaker: 'squirrel' as const, text })),
  ]
  const dialogueLines = dialogueLinesOverride && dialogueLinesOverride.length > 0
    ? dialogueLinesOverride
    : defaultDialogueLines
  const maxDialogStep = dialogueLines.length - 1
  const currentDialogue = dialogueLines[Math.min(dialogStep, maxDialogStep)]
  const isBotTurn = currentDialogue.speaker === 'bot'

  const fallbackPathById = useMemo(() => {
    const map = new Map<number, string>()
    if (!fallbackItems) return map

    for (const item of fallbackItems) {
      const normalizedId = Number(item.id)
      if (Number.isFinite(normalizedId) && item.path) {
        map.set(normalizedId, item.path)
      }
    }

    return map
  }, [fallbackItems])

  const resolveImagePath = (item: DatasetItem) => {
    if (item.path) return item.path

    const normalizedId = Number(item.id)
    if (!Number.isFinite(normalizedId)) return ''

    return fallbackPathById.get(normalizedId) ?? ''
  }

  const handleImageError = (item: DatasetItem) => {
    if (import.meta.env.DEV) {
      console.warn('[PetReflectionScreen] Failed to load image.', {
        itemId: item.id,
        itemPath: item.path,
      })
    }
  }

  const handleNext = () => {
    if (dialogStep < maxDialogStep) {
      setDialogStep((prev) => (prev < maxDialogStep ? prev + 1 : prev))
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

  useEffect(() => {
    if (!leftCharacterAnimationFrames || leftCharacterAnimationFrames.length === 0) {
      setLeftFrameIndex(0)
      return
    }

    const timer = window.setInterval(() => {
      setLeftFrameIndex((prev) => (prev + 1) % leftCharacterAnimationFrames.length)
    }, 250)

    return () => window.clearInterval(timer)
  }, [leftCharacterAnimationFrames])

  return (
    <>
      <div className="pet-reflection-shell pet-reflection-scene-shell">
        <div className="pet-reflection-scene-card" aria-label={`${activeLabel} 결과 지도`}>
          <header className="pet-reflection-scene-header">
            <img src={petLearnSemiTitleImage} alt="" aria-hidden className="pet-reflection-scene-title-bg" />
            <h2>{displayTitle}</h2>
            {comparison ? (
              <button
                type="button"
                className="pet-reflection-scene-toggle"
                onClick={() => setView((prev) => (prev === 'current' ? 'comparison' : 'current'))}
                aria-label={view === 'current' ? '1차 결과 보기' : '2차 결과 보기'}
              >
                <img
                  src={view === 'current' ? round1ButtonImage : round2ButtonImage}
                  alt=""
                  aria-hidden
                />
              </button>
            ) : null}
          </header>

          <section className="pet-reflection-scene-board" style={{ '--pet-ok-width': `${correctPercent}%` } as CSSProperties}>
            <article className="pet-reflection-scene-zone ok" style={{ flexBasis: `${correctPercent}%` }}>
              <p className="pet-reflection-scene-zone-title ok">
                <span className="label">알아본 친구들 <span className="count-wrap"><span className="count">{correctCount}</span>마리</span></span>
              </p>
              <div className="pet-reflection-scene-grid" aria-label="맞춘 사진">
                {correctResults.map((result, index) => {
                  const imagePath = resolveImagePath(result.item)
                  return (
                    <figure
                      key={result.item.id || result.item.path || `${activeLabel}-ok-${result.item.label}-${result.predicted}-${index}`}
                      className="pet-reflection-scene-tile"
                    >
                      {imagePath
                        ? <img src={imagePath} alt="" onError={() => handleImageError(result.item)} />
                        : <div className="pet-result-missing">사진</div>}
                    </figure>
                  )
                })}
              </div>
            </article>

            <article className="pet-reflection-scene-zone ng" style={{ flexBasis: `${incorrectPercent}%` }}>
              <p className="pet-reflection-scene-zone-title ng">
                <span className="label">헷갈린 친구들 <span className="count-wrap"><span className="count">{incorrectCount}</span>마리</span></span>
              </p>
              <div className="pet-reflection-scene-grid" aria-label="틀린 사진">
                {incorrectResults.map((result, index) => {
                  const imagePath = resolveImagePath(result.item)
                  return (
                    <figure
                      key={result.item.id || result.item.path || `${activeLabel}-ng-${result.item.label}-${result.predicted}-${index}`}
                      className="pet-reflection-scene-tile"
                    >
                      {imagePath
                        ? <img src={imagePath} alt="" onError={() => handleImageError(result.item)} />
                        : <div className="pet-result-missing">사진</div>}
                    </figure>
                  )
                })}
              </div>
            </article>
          </section>

          <div className="pet-reflection-scene-comment-wrap">
            <img
              src={displayedLeftCharacterImage}
              alt=""
              aria-hidden
              className="pet-reflection-scene-comment-left"
              style={leftCharacterScale ? { transform: `translateY(var(--pet-ai-idle-shift-y)) scale(${leftCharacterScale})` } : undefined}
            />
            <button
              type="button"
              className={`pet-reflection-scene-comment-bubble${isBotTurn ? ' is-bot-bubble' : ''}`}
              onClick={handleNext}
            >
              <img src={isBotTurn ? speechBubbleBotImage : speechBubbleImage} alt="" aria-hidden />
              <p>{currentDialogue.text}</p>
              <span className="pet-reflection-scene-comment-next" aria-hidden>다음 &gt;</span>
            </button>
            <img src={rightBotImage} alt="" aria-hidden className="pet-reflection-scene-comment-right" />
          </div>
        </div>
      </div>

    </>
  )
}
