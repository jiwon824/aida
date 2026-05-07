import { RAG_MISSION_CARDS } from '../data/ragMissionCards'
import type { RagSourceCardType } from '../types'
import RagCharacterDialoguePanel from './RagCharacterDialoguePanel'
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
    : 'AI가 정확히 답하려면 어떤 자료가 필요할까요?'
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
        <RagCharacterDialoguePanel
          speaker="hoho"
          advanceLabel={!isSelectionEnabled ? '다음' : undefined}
          onAdvance={!isSelectionEnabled ? onEnableSelection : undefined}
        >
          <p>{dialogueText}</p>
        </RagCharacterDialoguePanel>
      )}
    >
      <section
        className={[
          'rag-card-select-grid',
          isSelectionEnabled ? 'is-selectable' : 'is-preview',
        ].join(' ')}
        aria-label="자료 카드 후보 목록"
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
    </RagMissionFrame>
  )
}
