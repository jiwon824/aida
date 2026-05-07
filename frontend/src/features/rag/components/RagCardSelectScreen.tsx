import hohoIdleSrc from '@/assets/sprites/characters/hoho/hoho-idle-1.webp'
import tempUserSrc from '@/assets/sprites/characters/temp_user.webp'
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
  onSelectResidentCardAndAsk,
}: RagCardSelectScreenProps) {
  const dialogueText = isSelectionEnabled
    ? '정확한 본인 확인을 하려면 어떤 자료를 넣어야 할까요?'
    : 'AI가 참고할 자료가 세 장 있어요.'
  const previewCards = isSelectionEnabled
    ? RAG_MISSION_CARDS
    : RAG_MISSION_CARDS.map((card) => ({
      ...card,
      description: '',
      details: [],
      helperText: '',
    }))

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
      progressLabel="2 / 7"
      dialogue={(
        <StoryCharacterDialogueLeft
          characterName="호호"
          characterImageSrc={hohoIdleSrc}
          panelClassName="rag-character-dialogue-panel rag-card-select-dialogue"
        >
          <p className="story-dialogue-text">{dialogueText}</p>
          {!isSelectionEnabled ? (
            <button
              type="button"
              className="rag-dialogue-next-button"
              onClick={onEnableSelection}
            >
              다음
            </button>
          ) : null}
        </StoryCharacterDialogueLeft>
      )}
    >
      <>
        {isSelectionEnabled ? (
          <img className="rag-player-guide" src={tempUserSrc} alt="" aria-hidden="true" />
        ) : null}
        <section
          className={[
            'rag-card-select-grid',
            isSelectionEnabled ? 'is-selectable' : 'is-preview',
          ].join(' ')}
          aria-label="자료 카드 목록"
        >
          {previewCards.map((card) => (
            <RagSourceCard
              key={card.id}
              card={card}
              selected={isSelectionEnabled && selectedCard === card.id}
              disabled={!isSelectionEnabled || isSubmitting}
              onSelect={isSelectionEnabled ? handleSelectCard : undefined}
            />
          ))}
        </section>
      </>
    </RagMissionFrame>
  )
}
