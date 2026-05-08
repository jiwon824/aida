import residentIconSrc from '@/assets/images/story/rag/rag-2/a-icon.webp'
import stampSrc from '@/assets/images/story/rag/stamp.webp'

import type { RagResidentProfile } from '../types'
import RagCharacterDialoguePanel from './RagCharacterDialoguePanel'
import RagMissionFrame from './RagMissionFrame'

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
      dialogue={(
        <RagCharacterDialoguePanel
          speaker="hoho"
          action={(
            <button type="button" className="rag-action-button" onClick={onGoQuiz}>
              학습 확인
            </button>
          )}
        >
          <p>이제 진짜 우리 마을 주민이에요!</p>
        </RagCharacterDialoguePanel>
      )}
    >
      <section className="rag-reward-panel">
        <article className="rag-resident-id-card">
          <h2>{profile.nickname} 마을 주민증</h2>
          <div className="rag-resident-id-body">
            <img src={residentIconSrc} alt="" aria-hidden="true" />
            <dl>
              <div>
                <dt>이름</dt>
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
          </div>
          <img className="rag-registration-stamp-image" src={stampSrc} alt="등록 완료" />
        </article>
      </section>
    </RagMissionFrame>
  )
}
