import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import type { DatasetItem } from '../utils/datasetLoader'
import speechBubbleImage from '@/assets/images/story/pet/speech-bubble.webp'
import speechBubbleBotImage from '@/assets/images/story/pet/speech-bubble-bot.webp'
import round1ButtonImage from '@/assets/images/story/pet/round1-button.webp'
import round2ButtonImage from '@/assets/images/story/pet/round2-button.webp'
import aiIdle5Image from '@/assets/sprites/characters/portraits/ai-idle-5.webp'
import shelterBotImage from '@/assets/sprites/characters/portraits/botwihtpet3.webp'
import shelterBotRound2Image from '@/assets/sprites/characters/portraits/botwihtpet1.webp'
import petLearnSemiTitleImage from '@/assets/images/story/pet/pet-learn-semi-title.webp'
import { useSFX } from '@/features/story/shared/hooks/useSFX'

export interface PetReflectionResult {
  item: DatasetItem
  predicted: number
  confidence: number
  correct: boolean
}

export interface PetLearningDataPanel {
  title: string
  description: string
  items: DatasetItem[]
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
  learningData?: PetLearningDataPanel
  comparisonLearningData?: PetLearningDataPanel
  enableCompletionState?: boolean
  completionCtaLabel?: string
  onCompletionCta?: () => void
  completionCtaRightGap?: number
  completionCtaPositionMode?: 'bubble' | 'wrap'
  completionCtaWrapRightGap?: number
  completionCtaWrapBottomGap?: number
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
  accuracy,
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
  learningData,
  comparisonLearningData,
  enableCompletionState = false,
  completionCtaLabel = '돌아가기',
  onCompletionCta,
  completionCtaRightGap = 100,
  completionCtaPositionMode = 'bubble',
  completionCtaWrapRightGap = 120,
  completionCtaWrapBottomGap = 20,
}: PetReflectionScreenProps) {
  const renderZoneLabel = (keyword: string, count: number) => (
    <span className={`label${count >= 2 ? ' has-count' : ''}`}>
      {keyword}
      {count >= 2 ? <> <span className="count-wrap"><span className="count">{count}</span><span className="unit">마리</span></span></> : null}
    </span>
  )

  const completionCtaWidth = 160
  const completionCtaHeight = 52
  const completionCtaBottomGap = 20
  const [view, setView] = useState<'current' | 'comparison'>('current')
  const [dialogStep, setDialogStep] = useState(0)
  const [leftFrameIndex, setLeftFrameIndex] = useState(0)
  const [isCompleteState, setIsCompleteState] = useState(false)
  const [completionCtaPos, setCompletionCtaPos] = useState<{ left: number; top: number } | null>(null)
  const commentWrapRef = useRef<HTMLDivElement | null>(null)
  const commentBubbleRef = useRef<HTMLButtonElement | null>(null)
  const { playSFX, stopSFX } = useSFX()

  useEffect(() => {
    playSFX('success', false, 0.4)
  }, [playSFX])
  const activeLabel = view === 'comparison' && comparison ? comparison.label : currentLabel
  const displayTitle = view === 'comparison' && comparison ? '첫번째 학습 결과' : title
  const activeResults = view === 'comparison' && comparison ? comparison.results : results
  const activeAccuracy = view === 'comparison' && comparison ? comparison.accuracy : accuracy
  const correctResults = activeResults.filter((result) => result.correct)
  const incorrectResults = activeResults.filter((result) => !result.correct)
  const correctCount = correctResults.length
  const incorrectCount = incorrectResults.length
  const correctPercent = getZonePercent(correctCount, activeResults.length)
  const incorrectPercent = 100 - correctPercent
  const activeAccuracyPercent = Math.max(0, Math.min(100, Math.round(activeAccuracy)))
  const baselineAccuracy = comparison
    ? (view === 'comparison' ? accuracy : comparison.accuracy)
    : null
  const deltaAccuracy = baselineAccuracy === null ? null : Math.round(activeAccuracy - baselineAccuracy)
  const activeLearningData = view === 'comparison' && comparisonLearningData
    ? comparisonLearningData
    : learningData
  const visibleLearningItems = activeLearningData ? activeLearningData.items : []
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
    if (isCompleteState) return
    playSFX('click')
    if (dialogStep < maxDialogStep) {
      setDialogStep((prev) => (prev < maxDialogStep ? prev + 1 : prev))
      return
    }
    if (enableCompletionState) {
      setIsCompleteState(true)
      return
    }
    onContinue?.()
  }

  const handleCompletionCta = () => {
    playSFX('click')
    onCompletionCta?.()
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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctaLabel, dialogStep, onContinue])

  useEffect(() => {
    if (!leftCharacterAnimationFrames || leftCharacterAnimationFrames.length === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLeftFrameIndex(0)
      return
    }

    const timer = window.setInterval(() => {
      setLeftFrameIndex((prev) => (prev + 1) % leftCharacterAnimationFrames.length)
    }, 250)

    return () => window.clearInterval(timer)
  }, [leftCharacterAnimationFrames])

  useEffect(() => {
    if (!isCompleteState || !commentWrapRef.current || !commentBubbleRef.current) return

    const updatePosition = () => {
      if (!commentWrapRef.current || !commentBubbleRef.current) return
      if (completionCtaPositionMode === 'wrap') {
        const wrapWidth = commentWrapRef.current.offsetWidth
        const wrapHeight = commentWrapRef.current.offsetHeight
        setCompletionCtaPos({
          left: wrapWidth - completionCtaWrapRightGap - completionCtaWidth,
          top: wrapHeight - completionCtaWrapBottomGap - completionCtaHeight,
        })
        return
      }
      const wrapRect = commentWrapRef.current.getBoundingClientRect()
      const bubbleRect = commentBubbleRef.current.getBoundingClientRect()
      const localWidth = commentWrapRef.current.offsetWidth
      const scale = localWidth > 0 ? wrapRect.width / localWidth : 1
      const safeScale = Number.isFinite(scale) && scale > 0 ? scale : 1
      setCompletionCtaPos({
        left: (
          bubbleRect.right
          - wrapRect.left
          - (completionCtaRightGap * safeScale)
          - (completionCtaWidth * safeScale)
        ) / safeScale,
        top: (
          bubbleRect.top
          - wrapRect.top
          + bubbleRect.height
          - (completionCtaBottomGap * safeScale)
          - (completionCtaHeight * safeScale)
        ) / safeScale,
      })
    }

    updatePosition()
    window.addEventListener('resize', updatePosition)
    window.addEventListener('fullscreenchange', updatePosition)
    return () => {
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('fullscreenchange', updatePosition)
    }
  }, [
    completionCtaBottomGap,
    completionCtaHeight,
    completionCtaPositionMode,
    completionCtaRightGap,
    completionCtaWrapBottomGap,
    completionCtaWrapRightGap,
    completionCtaWidth,
    currentDialogue.text,
    isCompleteState,
  ])

  const [whyOpen, setWhyOpen] = useState(false)

  // Escape 키 또는 바깥 클릭으로 패널 닫기
  useEffect(() => {
    if (!whyOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setWhyOpen(false)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [whyOpen])

  return (
    <div className="pet-reflection-shell pet-reflection-scene-shell">
      <div className="pet-reflection-scene-card" aria-label={`${activeLabel} 결과 지도`}>
        <header className="pet-reflection-scene-header">
          <img src={petLearnSemiTitleImage} alt="" aria-hidden className="pet-reflection-scene-title-bg" />
          <h2>{displayTitle}</h2>
          {/* 정확도 수치 배지 */}
          <div className="pet-reflection-scene-accuracy-badge">
            {comparison ? (
              <>
                <span className="pet-acc-chip round1">
                  1차&nbsp;<strong>{Math.round(comparison.accuracy)}%</strong>
                </span>
                <span className="pet-acc-arrow">→</span>
                <span className="pet-acc-chip round2">
                  2차&nbsp;<strong>{Math.round(accuracy)}%</strong>
                </span>
                {deltaAccuracy !== null && (
                  <span className={`pet-acc-delta ${deltaAccuracy >= 0 ? 'up' : 'down'}`}>
                    {deltaAccuracy > 0 ? `+${deltaAccuracy}` : `${deltaAccuracy}`}%p
                  </span>
                )}
              </>
            ) : (
              <span className="pet-acc-chip round1">
                정확도&nbsp;<strong>{activeAccuracyPercent}%</strong>
              </span>
            )}
            {activeLearningData && visibleLearningItems.length > 0 && (
              <button
                type="button"
                className={`pet-acc-why-btn${whyOpen ? ' open' : ''}`}
                onClick={() => {
                  if (!whyOpen) {
                    playSFX("paper_turn");
                    setTimeout(() => stopSFX("paper_turn"), 400);
                  }
                  setWhyOpen((prev) => !prev);
                }}
                aria-expanded={whyOpen}
                aria-haspopup="dialog"
              >
                <span className="pet-acc-why-icon">📸</span>
                <span className="pet-acc-why-label">학습 데이터</span>
              </button>
            )}
          </div>
          {comparison ? (
            <button
              type="button"
              className="pet-reflection-scene-toggle"
              onClick={() => {
                playSFX("switch", false, 1.0);
                setView((prev) => (prev === 'current' ? 'comparison' : 'current'));
              }}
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
              {renderZoneLabel('알아본 친구들', correctCount)}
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
              {renderZoneLabel('헷갈린 친구들', incorrectCount)}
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

        {/* 학습 데이터 오버레이: 카드 위를 덮는 절대 포지션 모달 */}
        {whyOpen && activeLearningData && (
          <div
            className="pet-acc-why-overlay"
            onClick={() => setWhyOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="학습 데이터 패널"
          >
            <section
              className="pet-acc-why-panel"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="pet-acc-why-panel-header">
                <p className="pet-acc-why-desc">⚠️ {activeLearningData.description}</p>
                <button
                  type="button"
                  className="pet-acc-why-close"
                  onClick={() => setWhyOpen(false)}
                  aria-label="닫기"
                >
                  ✕
                </button>
              </div>
              <div className="pet-acc-why-grid">
                {visibleLearningItems.map((item, index) => {
                  const imagePath = resolveImagePath(item)
                  return (
                    <figure
                      key={item.id || item.path || `${activeLabel}-why-${item.label}-${index}`}
                      className="pet-acc-why-tile"
                    >
                      {imagePath
                        ? <img src={imagePath} alt="" onError={() => handleImageError(item)} />
                        : <div className="pet-result-missing">사진</div>}
                    </figure>
                  )
                })}
              </div>
            </section>
          </div>
        )}

        <div className="pet-reflection-scene-comment-wrap" ref={commentWrapRef}>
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
            ref={commentBubbleRef}
          >
            <img src={isBotTurn ? speechBubbleBotImage : speechBubbleImage} alt="" aria-hidden />
            <p>{currentDialogue.text}</p>
            {!isCompleteState && <span className="pet-reflection-scene-comment-next" aria-hidden>다음 &gt;</span>}
          </button>
          {isCompleteState && completionCtaPos && (
            <button
              type="button"
              className="pet-reflection-complete-cta"
              style={{ left: `${completionCtaPos.left}px`, top: `${completionCtaPos.top}px` }}
              onClick={handleCompletionCta}
            >
              {completionCtaLabel}
            </button>
          )}
          <img src={rightBotImage} alt="" aria-hidden className="pet-reflection-scene-comment-right" />
        </div>
      </div>
    </div>
  )
}

