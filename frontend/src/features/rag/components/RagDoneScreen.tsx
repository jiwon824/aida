import RagCharacterDialoguePanel from './RagCharacterDialoguePanel'
import RagMissionFrame from './RagMissionFrame'

type RagDoneScreenProps = {
  onNext: () => void
}

export default function RagDoneScreen({ onNext }: RagDoneScreenProps) {
  return (
    <RagMissionFrame
      title="미션 완료"
      progressLabel="7 / 7"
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
        <strong>기억해요!</strong>
        <ul>
          <li>어떤 자료를 봤는지 확인하기</li>
          <li>자료가 없으면 모른다고 말하기</li>
          <li>정확한 자료가 가장 중요해요</li>
        </ul>
      </section>
    </RagMissionFrame>
  )
}
