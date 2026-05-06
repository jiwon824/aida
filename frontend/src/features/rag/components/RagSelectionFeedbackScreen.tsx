import { getRagCharacterImage } from '../data/ragCharacterImages'
import { getRagFeedbackMessage } from '../data/ragFeedbackMessages'
import type { RagFeedbackType } from '../types'
import RagCharacterDialoguePanel from './RagCharacterDialoguePanel'
import RagCharacterSlot from './RagCharacterSlot'
import RagMissionFrame from './RagMissionFrame'
import RagSceneLayer from './RagSceneLayer'

type RagSelectionFeedbackScreenProps = {
  feedbackType: RagFeedbackType
  onRetry: () => void
}

export default function RagSelectionFeedbackScreen({
  feedbackType,
  onRetry,
}: RagSelectionFeedbackScreenProps) {
  const message = getRagFeedbackMessage(feedbackType)

  return (
    <RagMissionFrame
      title="자료 다시 확인"
      progressLabel="3 / 6"
      scene={(
        <RagSceneLayer>
          <RagCharacterSlot
            name="hoho"
            src={getRagCharacterImage('hoho', 'talking')}
            position="left"
            size="md"
          />
          <RagCharacterSlot
            name="ai"
            src={getRagCharacterImage('ai', 'idle')}
            position="center"
            size="lg"
          />
        </RagSceneLayer>
      )}
      dialogue={(
        <RagCharacterDialoguePanel
          speaker="hoho"
          action={(
            <button type="button" className="rag-action-button" onClick={onRetry}>
              다시 선택하기
            </button>
          )}
        >
          <p>{message.description}</p>
        </RagCharacterDialoguePanel>
      )}
    >
      <section className={`rag-feedback-panel type-${feedbackType}`}>
        <strong>{message.title}</strong>
        <p>{message.description}</p>
      </section>
    </RagMissionFrame>
  )
}
