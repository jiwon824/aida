import tempUserSrc from '@/assets/sprites/characters/temp_user.webp'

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
            position="right"
            size="md"
          />
          <RagCharacterSlot
            name="ai"
            src={getRagCharacterImage('ai', 'sitting')}
            position="center"
            size="lg"
          />
        </RagSceneLayer>
      )}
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
            <img src={tempUserSrc} alt="" aria-hidden="true" />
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
          <strong className="rag-registration-stamp">등록 완료!</strong>
        </article>
      </section>
    </RagMissionFrame>
  )
}
