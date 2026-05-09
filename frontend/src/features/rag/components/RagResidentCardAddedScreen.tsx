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
  const sourceCard = getRagMissionCard(cardType)

  return (
    <RagMissionFrame
      title={`${sourceCard.title} 추가`}
      progressLabel="3 / 7"
      dialogue={(
        <RagCharacterDialoguePanel
          speaker="ai"
          advanceLabel="다음 >"
          onAdvance={onNext}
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
        <RagSourceCard card={sourceCard} disabled compact />
      </section>
    </RagMissionFrame>
  )
}
