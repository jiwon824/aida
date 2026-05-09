import { useEffect, useState } from 'react'

import hohoThink1Src from '@/assets/images/story/rag/rag-2/hoho_think1.webp'
import hohoThink2Src from '@/assets/images/story/rag/rag-2/hoho_think2.webp'
import leftButtonSrc from '@/assets/images/story/rag/rag-5/left-button.webp'
import rightButtonSrc from '@/assets/images/story/rag/rag-5/right-button.webp'

import { RAG_MISSION_CARDS, getRagMissionCard } from '../data/ragMissionCards'
import type { RagSourceCardType } from '../types'
import RagCharacterDialoguePanel from './RagCharacterDialoguePanel'
import RagMissionFrame from './RagMissionFrame'
import RagSourceCard from './RagSourceCard'
import RagTypewriterText from './RagTypewriterText'

type RagCardSelectScreenProps = {
  selectedCard: RagSourceCardType | null
  isSelectionEnabled?: boolean
  isSubmitting?: boolean
  onEnableSelection: () => void
  onSelectCard: (cardType: RagSourceCardType) => void
  onConfirmInvalidCard: () => void
  onSelectResidentCardAndAsk: () => Promise<void>
}

const CARD_ORDER = RAG_MISSION_CARDS.map((card) => card.id)

export default function RagCardSelectScreen({
  selectedCard,
  isSelectionEnabled = true,
  isSubmitting = false,
  onEnableSelection,
  onSelectCard,
  onSelectResidentCardAndAsk,
}: RagCardSelectScreenProps) {
  const [focusedCard, setFocusedCard] = useState<RagSourceCardType | null>(selectedCard)
  const activeCard = focusedCard ? getRagMissionCard(focusedCard) : null
  const showDetail = isSelectionEnabled && activeCard

  useEffect(() => {
    if (!isSelectionEnabled) {
      setFocusedCard(null)
    }
  }, [isSelectionEnabled])

  const dialogueText = isSelectionEnabled
    ? '카드를 하나씩 확인해볼까요?'
    : 'AI가 볼 자료를 찾아왔어요!'

  const moveFocus = (direction: -1 | 1) => {
    const current = focusedCard ?? 'resident'
    const currentIndex = CARD_ORDER.indexOf(current)
    const nextIndex = (currentIndex + direction + CARD_ORDER.length) % CARD_ORDER.length
    setFocusedCard(CARD_ORDER[nextIndex] ?? 'resident')
  }

  const handleConfirm = () => {
    if (!focusedCard || isSubmitting) return

    if (focusedCard === 'resident') {
      void onSelectResidentCardAndAsk()
      return
    }

    onSelectCard(focusedCard)
  }

  return (
    <RagMissionFrame
      title={showDetail ? '자료 카드 확인' : '자료 카드 선택'}
      progressLabel="2 / 7"
      dialogue={!showDetail ? (
        <RagCharacterDialoguePanel
          speaker="hoho"
          characterImageSrc={!isSelectionEnabled ? hohoThink1Src : hohoThink2Src}
          portraitClassName={!isSelectionEnabled ? 'rag-card-preview-hoho-think' : 'rag-card-select-hoho-think'}
        >
          {!isSelectionEnabled ? (
            <RagTypewriterText
              text={dialogueText}
              className="story-dialogue-text"
              speed={60}
              completeDelay={1000}
              onComplete={onEnableSelection}
            />
          ) : (
            <p>{dialogueText}</p>
          )}
        </RagCharacterDialoguePanel>
      ) : undefined}
    >
      {showDetail ? (
        <section className={`rag-card-detail type-${activeCard.id}`} aria-label={`${activeCard.title} 확인`}>
          <button
            type="button"
            className="rag-card-detail-arrow prev"
            aria-label="이전 카드"
            onClick={() => moveFocus(-1)}
          >
            <img src={leftButtonSrc} alt="" aria-hidden="true" />
          </button>
          <RagSourceCard card={activeCard} selected compact />
          <article className="rag-card-detail-info">
            {renderCardDetail(activeCard.id)}
          </article>
          <button
            type="button"
            className="rag-card-detail-arrow next"
            aria-label="다음 카드"
            onClick={() => moveFocus(1)}
          >
            <img src={rightButtonSrc} alt="" aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`rag-card-detail-select type-${activeCard.id}`}
            disabled={isSubmitting}
            onClick={handleConfirm}
          >
            {isSubmitting ? '확인 중' : '이 카드 선택하기'}
          </button>
        </section>
      ) : (
        <section
          className={[
            'rag-card-select-grid',
            isSelectionEnabled ? 'is-selectable' : 'is-preview',
          ].join(' ')}
          aria-label="자료 카드 후보 목록"
        >
          {RAG_MISSION_CARDS.map((card) => (
            <RagSourceCard
              key={card.id}
              card={card}
              selected={selectedCard === card.id}
              disabled={!isSelectionEnabled || isSubmitting}
              compact
              onSelect={isSelectionEnabled ? setFocusedCard : undefined}
            />
          ))}
        </section>
      )}
    </RagMissionFrame>
  )
}

function renderCardDetail(cardType: RagSourceCardType) {
  if (cardType === 'resident') {
    return (
      <>
        <h2>
          이 카드는 <span>직접 등록한 정보</span>예요!
          <br />
          주민등록에 필요한 정보가 적혀 있어요
        </h2>
        <dl className="rag-card-detail-table">
          <div>
            <dt>닉네임</dt>
            <dd>아이</dd>
          </div>
          <div>
            <dt>좋아하는 색</dt>
            <dd>짙은 초록색</dd>
          </div>
          <div>
            <dt>좋아하는 음식</dt>
            <dd>도토리묵 무침</dd>
          </div>
        </dl>
      </>
    )
  }

  if (cardType === 'rumor') {
    return (
      <>
        <h2>
          이 카드는 누가 말한 이야기예요.
          <br />
          진짜인지 <span>확인이 필요해요!</span>
        </h2>
        <div className="rag-rumor-box">
          <strong>소문 내용</strong>
          <p>“아이는 당근 케이크를 좋아한대!”</p>
        </div>
      </>
    )
  }

  return (
    <>
      <h2>
        이 카드에는 적힌 정보가 없어요.
        <br />
        아직 아무 자료도 없는 카드예요!
      </h2>
      <div className="rag-empty-box">
        <strong>왜 정보가 없을까요?</strong>
        <p>
          아직 등록되지 않았거나,
          <br />
          정보를 찾을 수 없을 수 있어요.
        </p>
      </div>
    </>
  )
}
