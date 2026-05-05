import officeAiSrc from '@/assets/sprites/characters/bot/rag/community_center_bot_pixel_obj1.png'
import hohoIdleSrc from '@/assets/sprites/characters/hoho/hoho-idle-1.png'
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
  const isConfirmDisabled = !isSelectionEnabled || !selectedCard || isSubmitting
  const dialogueCharacterName = isSelectionEnabled ? '호호' : '사무소 AI'
  const dialogueCharacterImageSrc = isSelectionEnabled ? hohoIdleSrc : officeAiSrc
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

    if (selectedCard === 'resident') {
      void onSelectResidentCardAndAsk()
      return
    }

    onConfirmInvalidCard()
  }

  return (
    <RagMissionFrame
      title="자료 카드 선택"
      progressLabel="2 / 6"
      dialogue={(
        <StoryCharacterDialogueLeft
          characterName={dialogueCharacterName}
          characterImageSrc={dialogueCharacterImageSrc}
          panelClassName="rag-card-select-dialogue"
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
              onSelect={isSelectionEnabled ? onSelectCard : undefined}
            />
          ))}
        </section>
        <div className="rag-card-select-main-actions">
          <button
            type="button"
            className="rag-card-select-confirm-button"
            disabled={isSelectionEnabled ? isConfirmDisabled : false}
            onClick={handleConfirm}
          >
            {advanceLabel}
          </button>
        </div>
      </>
    </RagMissionFrame>
  )
}
