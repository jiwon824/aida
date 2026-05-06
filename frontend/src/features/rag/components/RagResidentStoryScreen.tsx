import bookSrc from '@/assets/images/story/rag/book.webp'
import cardSrc from '@/assets/images/story/rag/card.webp'
import hohoWritingSrc from '@/assets/images/story/rag/hoho-writing.webp'
import officeAiSrc from '@/assets/sprites/characters/bot/rag/community_center_bot_pixel_obj1.webp'
import type { MockResidentProfile } from '../data/mockResidentProfile'
import { RAG_MISSION_CARDS } from '../data/ragMissionCards'
import {
  getRagResidentStorySceneText,
  type RagResidentStoryScene,
} from '../data/ragResidentStoryScenes'
import RagCharacterDialoguePanel from './RagCharacterDialoguePanel'
import RagMissionFrame from './RagMissionFrame'
import RagSourceCard from './RagSourceCard'

type RagResidentStoryScreenProps = {
  scene: RagResidentStoryScene
  profile: MockResidentProfile
  isAnswerReady: boolean
  onNext: () => void
  onGoEvidence: () => void
}

const speakerLabels: Record<
  RagResidentStoryScene['speaker'],
  React.ComponentProps<typeof RagCharacterDialoguePanel>['speaker']
> = {
  player: 'player',
  hoho: 'hoho',
  'office-ai': 'office-ai',
}

export default function RagResidentStoryScreen({
  scene,
  profile,
  isAnswerReady,
  onNext,
  onGoEvidence,
}: RagResidentStoryScreenProps) {
  const text = getRagResidentStorySceneText(scene, profile)
  const isFinalScene = scene.id === 'S232'
  const actionLabel = isFinalScene ? scene.ctaLabel : '다음'
  const actionDisabled = isFinalScene && !isAnswerReady
  const handleAction = isFinalScene ? onGoEvidence : onNext

  return (
    <RagMissionFrame
      title="자료 카드 선택 미션"
      progressLabel="3 / 6"
      dialogue={(
        <RagCharacterDialoguePanel
          speaker={speakerLabels[scene.speaker]}
          advanceDisabled={actionDisabled}
          advanceLabel={actionLabel}
          onAdvance={handleAction}
        >
          <p>{text}</p>
        </RagCharacterDialoguePanel>
      )}
    >
      <section
        className={[
          'rag-resident-story-board',
          `scene-${scene.id.toLowerCase()}`,
          `visual-${scene.visual}`,
        ].join(' ')}
      >
        {renderStoryVisual(scene, profile)}
      </section>
    </RagMissionFrame>
  )
}

function renderStoryVisual(
  scene: RagResidentStoryScene,
  profile: MockResidentProfile,
) {
  if (scene.visual === 'card-feedback') {
    return (
      <div className="rag-resident-story-card-feedback" aria-label="선택한 주민 카드 확인">
        {RAG_MISSION_CARDS.map((card) => (
          <RagSourceCard
            key={card.id}
            card={card}
            selected={card.id === 'resident'}
            disabled={card.id !== 'resident'}
            onSelect={undefined}
          />
        ))}
      </div>
    )
  }

  if (scene.visual === 'ai-reading-book' || scene.visual === 'ai-answer') {
    return (
      <div className="rag-resident-story-ai-reading-scene" aria-label="사무소 AI가 주민등록 책을 보고 근거를 확인하는 장면">
        <img className="rag-resident-story-ai-reading-bot" src={officeAiSrc} alt="" draggable="false" />
        <img className="rag-resident-story-ai-reading-book" src={bookSrc} alt="" draggable="false" />
        <span className="rag-resident-story-search-glow" aria-hidden="true" />
        <dl className="rag-resident-story-book-fields" aria-label="주민등록 책에 기록된 정보">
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
      </div>
    )
  }

  return (
    <div
      className="rag-resident-story-registration-scene"
      aria-label="호호가 주민 카드를 주민등록 책에 옮겨 적는 장면"
    >
      <img className="rag-resident-story-book" src={bookSrc} alt="" draggable="false" />
      <img className="rag-resident-story-card-item" src={cardSrc} alt="" draggable="false" />
      <img className="rag-resident-story-hoho-writing" src={hohoWritingSrc} alt="" draggable="false" />
      <dl className="rag-resident-story-book-fields" aria-label="주민등록 책에 기록된 정보">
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
    </div>
  )
}
