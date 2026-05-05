import { RAG_MISSION_CARDS } from '../data/ragMissionCards'
import type { RagSourceCardType } from '../types'
import { getRagCharacterImage } from '../data/ragCharacterImages'
import RagCharacterSlot from './RagCharacterSlot'
import RagDialoguePanel from './RagDialoguePanel'
import RagMissionFrame from './RagMissionFrame'
import RagSceneLayer from './RagSceneLayer'
import RagSourceCard from './RagSourceCard'

type RagCardSelectScreenProps = {
  selectedCard: RagSourceCardType | null
  isSubmitting?: boolean
  onSelectCard: (cardType: RagSourceCardType) => void
  onConfirmInvalidCard: () => void
  onSelectResidentCardAndAsk: () => Promise<void>
}

export default function RagCardSelectScreen({
  selectedCard,
  isSubmitting = false,
  onSelectCard,
  onConfirmInvalidCard,
  onSelectResidentCardAndAsk,
}: RagCardSelectScreenProps) {
  const confirmLabel = selectedCard === 'resident' ? 'AI에게 물어보기' : '이 자료로 확인하기'
  const isConfirmDisabled = !selectedCard || isSubmitting

  const handleConfirm = () => {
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
      scene={(
        <RagSceneLayer>
          <RagCharacterSlot
            name="ai"
            src={getRagCharacterImage('ai', 'reading')}
            position="center"
            size="lg"
          />
          <RagCharacterSlot
            name="cappy"
            src={getRagCharacterImage('cappy', 'letter')}
            position="right"
            size="md"
          />
        </RagSceneLayer>
      )}
      dialogue={(
        <RagDialoguePanel
          speaker="AI"
          action={(
            <button
              type="button"
              className="rag-action-button"
              disabled={isConfirmDisabled}
              onClick={handleConfirm}
            >
              {isSubmitting ? '확인 중' : confirmLabel}
            </button>
          )}
        >
          <p>내가 정확히 답할 수 있도록 근거가 되는 자료를 골라줘.</p>
        </RagDialoguePanel>
      )}
    >
      <section className="rag-card-select-grid" aria-label="자료 카드 목록">
        {RAG_MISSION_CARDS.map((card) => (
          <RagSourceCard
            key={card.id}
            card={card}
            selected={selectedCard === card.id}
            disabled={isSubmitting}
            onSelect={onSelectCard}
          />
        ))}
      </section>
    </RagMissionFrame>
  )
}
