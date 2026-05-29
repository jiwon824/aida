import { useCallback, useEffect, useState, type AnimationEvent, type CSSProperties } from 'react'

import aiCardAddedSrc from '@/assets/sprites/characters/portraits/community_center_bot_pixel_obj3.webp'
import { useSFX } from '@/features/story/shared/hooks/useSFX'

import { getRagMissionCard } from '../data/ragMissionCards'
import type { RagSourceCardType } from '../types'
import RagCharacterDialoguePanel from './RagCharacterDialoguePanel'
import RagMissionFrame from './RagMissionFrame'
import RagSourceCard from './RagSourceCard'

type RagResidentCardAddedScreenProps = {
  cardType: RagSourceCardType
  onNext: () => void
}

export default function RagResidentCardAddedScreen({
  cardType,
  onNext,
}: RagResidentCardAddedScreenProps) {
  const [isSendingCard, setIsSendingCard] = useState(false)
  const [isComplete, setIsComplete] = useState(false)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const { playSFX } = useSFX()
  const sourceCard = getRagMissionCard(cardType)
  const dialogueText = `좋아요!\n${sourceCard.title}를 추가할게요!`
  const sendStyle = {
    '--send-x': cardType === 'resident' ? '-420px' : '-420px',
    '--send-y': cardType === 'resident' ? '310px' : '310px',
  } as CSSProperties
  const startCardSend = useCallback(() => {
    if (isSendingCard || isComplete) return

    playSFX('card_slide', false, 0.7)
    if (
      typeof window !== 'undefined'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setIsComplete(true)
      onNext()
      return
    }

    setIsSendingCard(true)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isComplete, isSendingCard, onNext])

  useEffect(() => {
    if (!isTransitioning) return undefined

    const timer = window.setTimeout(onNext, 420)

    return () => window.clearTimeout(timer)
  }, [isTransitioning, onNext])

  const handleCardSendEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.currentTarget !== event.target) return
    if (isComplete) return

    setIsComplete(true)
    setIsTransitioning(true)
    playSFX('card_attach', false, 0.7)
  }

  return (
    <RagMissionFrame
      title={`${sourceCard.title} 추가`}
      progressLabel="3 / 7"
      dialogue={(
        <RagCharacterDialoguePanel
          speaker="ai"
          characterImageSrc={aiCardAddedSrc}
          portraitClassName="rag-source-card-added-ai"
          advanceLabel="다음 >"
          typewriterText={dialogueText}
          typewriterHighlightText={sourceCard.title}
          typewriterHighlightClassName={`rag-dialogue-highlight-card type-${cardType}`}
          typewriterSpeed={60}
          typewriterCompleteDelay={180}
          advanceDisabled={isSendingCard}
          onTypewriterComplete={startCardSend}
          onAdvance={startCardSend}
        >
          <p>
            좋아요!
            <br />
            <span className={`rag-dialogue-highlight-card type-${cardType}`}>
              {sourceCard.title}
            </span>
            를 추가할게요!
          </p>
        </RagCharacterDialoguePanel>
      )}
    >
      <section
        className={`rag-source-card-added type-${cardType}`}
        aria-label={`${sourceCard.title} 추가 안내`}
      >
        <div
          className={[
            'rag-source-card-send-wrapper',
            isSendingCard ? 'is-sending' : '',
          ].filter(Boolean).join(' ')}
          style={sendStyle}
          onAnimationEnd={handleCardSendEnd}
        >
          <RagSourceCard
            card={sourceCard}
            disabled
            compact
          />
        </div>
        {isTransitioning ? (
          <div className="rag-source-card-transition-buffer" aria-hidden="true">
            <span />
            <i />
            <i />
            <i />
          </div>
        ) : null}
      </section>
    </RagMissionFrame>
  )
}
