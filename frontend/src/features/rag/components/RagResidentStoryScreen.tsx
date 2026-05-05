import bookSrc from '@/assets/images/story/rag/book.png'
import cardSrc from '@/assets/images/story/rag/card.png'
import hohoWritingSrc from '@/assets/images/story/rag/hoho-writing.png'
import type { MockResidentProfile } from '../data/mockResidentProfile'
import {
  getRagResidentStorySceneText,
  type RagResidentStoryScene,
} from '../data/ragResidentStoryScenes'
import RagCharacterDialoguePanel from './RagCharacterDialoguePanel'
import RagMissionFrame from './RagMissionFrame'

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
  narration: 'office-ai',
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
          scene.isRegistrationEffect ? 'registration-effect' : '',
        ].filter(Boolean).join(' ')}
      >
        <div className="rag-resident-story-registration-scene" aria-label="호호가 주민 카드를 주민등록 책에 옮겨 적는 장면">
          <img className="rag-resident-story-book" src={bookSrc} alt="" draggable="false" />
          <img className="rag-resident-story-card-item" src={cardSrc} alt="" draggable="false" />
          <img className="rag-resident-story-hoho-writing" src={hohoWritingSrc} alt="" draggable="false" />
        </div>
      </section>
    </RagMissionFrame>
  )
}
