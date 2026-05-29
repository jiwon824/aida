import { type CSSProperties, useEffect, useState } from 'react'

import hohoThink1Src from '@/assets/sprites/characters/portraits/hoho_think1.webp'
import hohoThink2Src from '@/assets/sprites/characters/portraits/hoho_think2.webp'
import bubbleIconSrc from '@/assets/images/story/rag/rag-2/bubble_icon.webp'
import colorIconSrc from '@/assets/images/story/rag/rag-2/color.webp'
import foodIconSrc from '@/assets/images/story/rag/rag-2/food.webp'
import nicknameIconSrc from '@/assets/images/story/rag/rag-2/nickname.webp'
import questionIconSrc from '@/assets/images/story/rag/rag-2/question_icon.webp'
import residentButtonSrc from '@/assets/images/story/rag/rag-5/a-button.webp'
import rumorButtonSrc from '@/assets/images/story/rag/rag-5/b-button.webp'
import emptyButtonSrc from '@/assets/images/story/rag/rag-5/c-button.webp'
import leftButtonSrc from '@/assets/images/story/rag/rag-5/left-button.webp'
import rightButtonSrc from '@/assets/images/story/rag/rag-5/right-button.webp'
import { useSFX } from '@/features/story/shared/hooks/useSFX'

import { RAG_MISSION_CARDS, getRagMissionCard } from '../data/ragMissionCards'
import type { RagResidentProfile, RagSourceCardType } from '../types'
import RagCharacterDialoguePanel from './RagCharacterDialoguePanel'
import RagMissionFrame from './RagMissionFrame'
import RagSourceCard from './RagSourceCard'

type RagCardSelectScreenProps = {
  selectedCard: RagSourceCardType | null
  isSelectionEnabled?: boolean
  isSubmitting?: boolean
  residentProfile: RagResidentProfile
  onEnableSelection: () => void
  onSelectCard: (cardType: RagSourceCardType) => void
  onConfirmInvalidCard: () => void
  onSelectResidentCardAndAsk: () => Promise<void>
}

const CARD_ORDER = RAG_MISSION_CARDS.map((card) => card.id)
const CARD_DETAIL_TRANSITION_MS = 560
const CARD_DETAIL_ENTER_MS = 1400

type CardViewState = 'select' | 'moving' | 'detail'

export default function RagCardSelectScreen({
  selectedCard,
  isSelectionEnabled = true,
  isSubmitting = false,
  residentProfile,
  onEnableSelection,
  onSelectCard,
  onSelectResidentCardAndAsk,
}: RagCardSelectScreenProps) {
  const [focusedCard, setFocusedCard] = useState<RagSourceCardType | null>(selectedCard)
  const [viewState, setViewState] = useState<CardViewState>(selectedCard ? 'detail' : 'select')
  const [isDetailEntering, setIsDetailEntering] = useState(false)
  const { playSFX } = useSFX()
  const activeCard = focusedCard ? getRagMissionCard(focusedCard) : null
  const showDetail = isSelectionEnabled && activeCard && viewState === 'detail'
  const detailSelectButtonImage = activeCard?.id === 'resident'
    ? residentButtonSrc
    : activeCard?.id === 'rumor'
      ? rumorButtonSrc
      : activeCard?.id === 'empty'
        ? emptyButtonSrc
      : undefined

  useEffect(() => {
    if (!isSelectionEnabled) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFocusedCard(null)
      setViewState('select')
      setIsDetailEntering(false)
      return
    }

    if (selectedCard) {
      setFocusedCard(selectedCard)
      setViewState('detail')
      setIsDetailEntering(false)
    }
  }, [isSelectionEnabled, selectedCard])

  useEffect(() => {
    if (!isSelectionEnabled || selectedCard) return
    playSFX('card_slide', false, 0.55)
  }, [isSelectionEnabled, playSFX, selectedCard])

  useEffect(() => {
    if (viewState !== 'moving') return undefined

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setViewState('detail')
      setIsDetailEntering(false)
      return undefined
    }

    const timeoutId = window.setTimeout(() => {
      setViewState('detail')
      setIsDetailEntering(true)
    }, CARD_DETAIL_TRANSITION_MS)

    return () => window.clearTimeout(timeoutId)
  }, [viewState])

  useEffect(() => {
    if (!isDetailEntering) return undefined

    const timeoutId = window.setTimeout(() => {
      setIsDetailEntering(false)
    }, CARD_DETAIL_ENTER_MS)

    return () => window.clearTimeout(timeoutId)
  }, [isDetailEntering])

  const dialogueText = isSelectionEnabled
    ? '카드를 하나씩 확인해볼까요?'
    : 'AI가 볼 자료를 찾아왔어요!'

  const moveFocus = (direction: -1 | 1) => {
    const current = focusedCard ?? 'resident'
    const currentIndex = CARD_ORDER.indexOf(current)
    const nextIndex = (currentIndex + direction + CARD_ORDER.length) % CARD_ORDER.length
    playSFX('click', false, 0.45)
    setFocusedCard(CARD_ORDER[nextIndex] ?? 'resident')
  }

  const handlePreviewCardSelect = (cardType: RagSourceCardType) => {
    if (!isSelectionEnabled || isSubmitting) return

    setFocusedCard(cardType)
    setViewState('moving')
    playSFX('card_slide', false, 0.65)
  }

  const handleConfirm = () => {
    if (!focusedCard || isSubmitting) return

    playSFX('card_attach', false, 0.7)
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
          portraitBottomOffset="-10px"
          typewriterText={dialogueText}
          typewriterSpeed={60}
          typewriterCompleteDelay={isSelectionEnabled ? undefined : 1000}
          onTypewriterComplete={isSelectionEnabled ? undefined : onEnableSelection}
        >
          <p>{dialogueText}</p>
        </RagCharacterDialoguePanel>
      ) : undefined}
    >
      {showDetail ? (
        <section
          className={[
            'rag-card-detail',
            `type-${activeCard.id}`,
            isDetailEntering ? 'is-entering' : '',
          ].join(' ')}
          aria-label={`${activeCard.title} 확인`}
        >
          <button
            type="button"
            className="rag-card-detail-arrow prev"
            aria-label="이전 카드"
            onClick={() => moveFocus(-1)}
          >
            <img src={leftButtonSrc} alt="" aria-hidden="true" />
          </button>
          <RagSourceCard
            card={activeCard}
            selected
            compact
          />
          <article className="rag-card-detail-info">
            {renderCardDetail(activeCard.id, residentProfile)}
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
            className={[
              'rag-card-detail-select',
              `type-${activeCard.id}`,
              isSubmitting ? 'is-confirming' : '',
            ].join(' ')}
            style={
              detailSelectButtonImage
                ? ({ '--rag-detail-select-image': `url(${detailSelectButtonImage})` } as CSSProperties)
                : undefined
            }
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
            viewState === 'moving' ? 'is-moving' : '',
          ].join(' ')}
          aria-label="자료 카드 후보 목록"
        >
          {RAG_MISSION_CARDS.map((card) => (
            <RagSourceCard
              key={card.id}
              card={card}
              selected={(viewState === 'moving' ? focusedCard : selectedCard) === card.id}
              disabled={!isSelectionEnabled || isSubmitting || viewState === 'moving'}
              compact
              onSelect={isSelectionEnabled ? handlePreviewCardSelect : undefined}
            />
          ))}
        </section>
      )}
    </RagMissionFrame>
  )
}

function renderCardDetail(cardType: RagSourceCardType, residentProfile: RagResidentProfile) {
  if (cardType === 'resident') {
    return (
      <>
        <h2>
          이 카드는 <span>직접 등록한 정보</span>에요!
          <br />
          주민등록에 필요한 정보가 적혀 있어요
        </h2>
        <dl className="rag-card-detail-table">
          <div>
            <dt>
              <img src={nicknameIconSrc} alt="" aria-hidden="true" />
              <span>닉네임</span>
            </dt>
            <dd>{residentProfile.nickname}</dd>
          </div>
          <div>
            <dt>
              <img src={colorIconSrc} alt="" aria-hidden="true" />
              <span>좋아하는 색</span>
            </dt>
            <dd>{residentProfile.favoriteColor}</dd>
          </div>
          <div>
            <dt>
              <img src={foodIconSrc} alt="" aria-hidden="true" />
              <span>좋아하는 음식</span>
            </dt>
            <dd>{residentProfile.favoriteFood}</dd>
          </div>
        </dl>
      </>
    )
  }

  if (cardType === 'rumor') {
    return (
      <>
        <h2>
          이 카드는 누가 말한 이야기에요.
          <br />
          진짜인지 <span>확인이 필요해요!</span>
        </h2>
        <div className="rag-rumor-box">
          <img src={bubbleIconSrc} alt="" aria-hidden="true" />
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
        <img src={questionIconSrc} alt="" aria-hidden="true" />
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
