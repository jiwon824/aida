import hohoIdleSrc from '@/assets/sprites/characters/hoho/hoho-idle-1.webp'
import { StoryCharacterDialogueLeft } from '@/features/story/shared/components/StoryCharacterDialogue'

import { RAG_MISSION_CARDS } from '../data/ragMissionCards'
import type { RagSourceCardType } from '../types'
import RagMissionFrame from './RagMissionFrame'
import RagSourceCard from './RagSourceCard'

type RagCardSelectScreenProps = {
  selectedCard: RagSourceCardType | null
  isSelectionEnabled?: boolean
  isSubmitting?: boolean
  onEnableSelection: () => void
  onSelectCard: (cardType: RagSourceCardType) => void
  onConfirmInvalidCard: () => void
  onSelectResidentCardAndAsk: () => Promise<void>
}

export default function RagCardSelectScreen({
  selectedCard,
  isSelectionEnabled = true,
  isSubmitting = false,
  onEnableSelection,
  onSelectCard,
  onConfirmInvalidCard,
  onSelectResidentCardAndAsk,
}: RagCardSelectScreenProps) {
  const confirmLabel = '이 자료로 확인하기'
  const isConfirmDisabled = isSelectionEnabled && !selectedCard
  const dialogueCharacterName = '호호'
  const dialogueCharacterImageSrc = hohoIdleSrc
  const dialogueText = isSelectionEnabled
    ? '정확한 본인 확인을 하려면 어떤 자료를 넣어야 할까요?'
    : '사무소 AI가 참고할 자료가 세 장 있어요.'
  const advanceLabel = isSelectionEnabled
    ? isSubmitting ? '확인 중' : confirmLabel
    : '다음'

  const handleConfirm = () => {
    if (!isSelectionEnabled) {
      onEnableSelection()
      return
    }

    if (!selectedCard || isSubmitting) return
    onConfirmInvalidCard()
  }

  const handleSelectCard = (cardType: RagSourceCardType) => {
    if (!isSelectionEnabled || isSubmitting) return

    if (cardType === 'resident') {
      void onSelectResidentCardAndAsk()
      return
    }

    onSelectCard(cardType)
  }

  return (
    <RagMissionFrame
      title="자료 카드 선택"
      progressLabel="2 / 6"
      dialogue={(
        <StoryCharacterDialogueLeft
          characterName={dialogueCharacterName}
          characterImageSrc={dialogueCharacterImageSrc}
          panelClassName="rag-character-dialogue-panel rag-card-select-dialogue"
        >
          <p className="story-dialogue-text">{dialogueText}</p>
        </StoryCharacterDialogueLeft>
      )}
    >
      <>
        <section className="rag-card-select-grid" aria-label="자료 카드 목록">
          {RAG_MISSION_CARDS.map((card) => (
            <RagSourceCard
              key={card.id}
              card={card}
              selected={isSelectionEnabled && selectedCard === card.id}
              disabled={!isSelectionEnabled || isSubmitting}
              onSelect={isSelectionEnabled ? handleSelectCard : undefined}
            />
          ))}
        </section>
        <div className="rag-card-select-main-actions">
          <button
            type="button"
            className="rag-card-select-confirm-button"
            disabled={isSelectionEnabled ? isConfirmDisabled || isSubmitting : false}
            onClick={handleConfirm}
          >
            {advanceLabel}
          </button>
        </div>
      </>
    </RagMissionFrame>
  )
}
