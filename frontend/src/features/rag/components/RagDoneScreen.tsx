import { getRagCharacterImage } from '../data/ragCharacterImages'
import RagCharacterDialoguePanel from './RagCharacterDialoguePanel'
import RagCharacterSlot from './RagCharacterSlot'
import RagMissionFrame from './RagMissionFrame'
import RagSceneLayer from './RagSceneLayer'

type RagDoneScreenProps = {
  onNext: () => void
}

export default function RagDoneScreen({ onNext }: RagDoneScreenProps) {
  return (
    <RagMissionFrame
      title="미션 완료"
      progressLabel="7 / 7"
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
            <button type="button" className="rag-action-button" onClick={onNext}>
              다음으로
            </button>
          )}
        >
          <p>수고했어요! AI는 정확한 자료와 근거를 보고 답해야 해요.</p>
        </RagCharacterDialoguePanel>
      )}
    >
      <section className="rag-done-panel">
        <strong>미션 완료!</strong>
        <p>AI의 답을 볼 때는 근거를 확인해야 한다는 걸 배웠어요.</p>
      </section>
    </RagMissionFrame>
  )
}
