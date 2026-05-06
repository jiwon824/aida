import { getRagCharacterImage } from '../data/ragCharacterImages'
import type { RagResidentProfile } from '../types'
import RagCharacterDialoguePanel from './RagCharacterDialoguePanel'
import RagCharacterSlot from './RagCharacterSlot'
import RagMissionFrame from './RagMissionFrame'
import RagSceneLayer from './RagSceneLayer'

type RagRewardScreenProps = {
  profile: RagResidentProfile
  onGoQuiz: () => void
}

export default function RagRewardScreen({
  profile,
  onGoQuiz,
}: RagRewardScreenProps) {
  return (
    <RagMissionFrame
      title="주민 등록 완료"
      progressLabel="5 / 7"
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
            src={getRagCharacterImage('ai', 'sitting')}
            position="center"
            size="lg"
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
            <button type="button" className="rag-action-button" onClick={onGoQuiz}>
              퀴즈 풀기
            </button>
          )}
        >
          <p>이제 진짜 우리 마을 주민이에요!</p>
        </RagCharacterDialoguePanel>
      )}
    >
      <section className="rag-reward-panel">
        <article className="rag-reward-card">
          <span>정식 마을 주민증</span>
          <strong>{profile.nickname}</strong>
          <p>{profile.favoriteColor} / {profile.favoriteFood}</p>
        </article>
        <p>근거를 확인했으니 주민 등록이 완료됐어.</p>
      </section>
    </RagMissionFrame>
  )
}
