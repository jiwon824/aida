import { getRagCharacterImage } from '../data/ragCharacterImages'
import type { MockResidentProfile } from '../data/mockResidentProfile'
import RagCharacterDialoguePanel from './RagCharacterDialoguePanel'
import RagCharacterSlot from './RagCharacterSlot'
import RagMissionFrame from './RagMissionFrame'
import RagSceneLayer from './RagSceneLayer'

type RagRegistrationCompleteScreenProps = {
  profile: MockResidentProfile
  onNext?: () => void
}

export default function RagRegistrationCompleteScreen({
  profile,
  onNext,
}: RagRegistrationCompleteScreenProps) {
  return (
    <RagMissionFrame
      title="주민 등록 완료"
      progressLabel="6 / 6"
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
          action={onNext && (
            <button type="button" className="rag-action-button" onClick={onNext}>
              다음으로
            </button>
          )}
        >
          <p>근거를 확인했으니 주민 등록이 완료됐어.</p>
        </RagCharacterDialoguePanel>
      )}
    >
      <section className="rag-complete-panel">
        <strong>진짜 주민 등록 완료</strong>
        <dl className="rag-profile-summary">
          <div>
            <dt>닉네임</dt>
            <dd>{profile.nickname}</dd>
          </div>
          <div>
            <dt>좋아하는 색</dt>
            <dd>{profile.favoriteColor}</dd>
          </div>
          <div>
            <dt>좋아하는 음식</dt>
            <dd>{profile.favoriteFood}</dd>
          </div>
        </dl>
      </section>
    </RagMissionFrame>
  )
}
