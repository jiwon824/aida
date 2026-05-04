import { getRagCharacterImage } from '../data/ragCharacterImages'
import RagCharacterSlot from './RagCharacterSlot'
import RagDialoguePanel from './RagDialoguePanel'
import RagMissionFrame from './RagMissionFrame'
import RagSceneLayer from './RagSceneLayer'

type RagIntroScreenProps = {
  onNext: () => void
}

export default function RagIntroScreen({ onNext }: RagIntroScreenProps) {
  return (
    <RagMissionFrame
      title="자료 카드 찾기"
      progressLabel="1 / 6"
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
          speaker="호호"
          action={(
            <button type="button" className="rag-action-button" onClick={onNext}>
              시작하기
            </button>
          )}
        >
          <p>주민 등록을 하려면 AI가 믿을 수 있는 자료 카드를 골라야 해.</p>
        </RagDialoguePanel>
      )}
    >
      <section className="rag-mission-card-panel">
        <strong>미션</strong>
        <p>소문이나 빈 자료가 아니라, 주민 정보가 적힌 카드를 찾아보자.</p>
      </section>
    </RagMissionFrame>
  )
}
