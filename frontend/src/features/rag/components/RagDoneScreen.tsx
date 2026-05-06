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
            name="cappy"
            src={getRagCharacterImage('cappy', 'sitting')}
            position="right"
            size="md"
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
          <p>수고했어요! 모든 미션을 완료했습니다.</p>
        </RagCharacterDialoguePanel>
      )}
    >
      <section className="rag-done-panel">
        <strong>미션 완료!</strong>
        <p>AI는 정확한 자료를 바탕으로 대답해야 한다는 것을 배웠어요.</p>
      </section>
    </RagMissionFrame>
  )
}
