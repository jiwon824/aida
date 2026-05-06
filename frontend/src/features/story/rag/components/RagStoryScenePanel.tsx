import AiMissionFeedback from '@/components/guide/AiMissionFeedback'

import { isRagStoryHandoffScene } from '../../data/ragStory'
import type { StoryScene } from '../../types'
import type { StoryEntryMode } from '../../utils/storyCompletionAction'
import { getRagSpeakerDialogueConfig } from '../../utils/ragSpeakerDialogue'
import type { StoryProfileDraft } from '../../utils/storyProfileDraft'
import StoryChoice from '../../shared/components/StoryChoice'
import {
  StoryCharacterDialogueLeft,
  StoryCharacterDialogueRight,
} from '../../shared/components/StoryCharacterDialogue'
import StoryDialogue from '../../shared/components/StoryDialogue'
import StoryDialoguePanel from '../../shared/components/StoryDialoguePanel'
import RagStoryEvidenceCard from './RagStoryEvidenceCard'

type RagStoryScenePanelProps = {
  scene: StoryScene
  storyProfile: StoryProfileDraft
  isEnding: boolean
  lastFeedback: string
  savingCompletion: boolean
  entryMode: StoryEntryMode
  onAdvance: () => void
  onMoveToRagExperience: () => void
  onSelectChoice: (choiceId: string) => void
}

export default function RagStoryScenePanel({
  scene,
  storyProfile,
  isEnding,
  lastFeedback,
  savingCompletion,
  entryMode,
  onAdvance,
  onMoveToRagExperience,
  onSelectChoice,
}: RagStoryScenePanelProps) {
  const showPlaceholder = scene.placeholder || scene.kind === 'ui' || scene.kind === 'interaction'
  const canAdvanceDialogue = !scene.choices && !showPlaceholder
  const advanceLabel = scene.nextSceneId ? '다음' : entryMode === 'onboarding' ? '회원가입 완료' : '스토리 완료'
  const advanceDisabled = !scene.nextSceneId && savingCompletion
  const ragSpeakerDialogue = getRagSpeakerDialogueConfig('RAG', scene.speaker)
  const showAdvanceAction = !scene.choices && !isRagStoryHandoffScene(scene.id) && !showPlaceholder
  const sceneNumber = scene.sourceId ? Number(scene.sourceId.slice(1)) : Number.NaN
  const showEvidenceCard = isEnding && !Number.isNaN(sceneNumber) && sceneNumber >= 248
  const panelClassName = showEvidenceCard ? 'story-scene-dialogue-panel-expanded' : undefined

  const renderPlaceholder = () => {
    if (scene.id === 'rag-s219') {
      return (
        <div className="story-placeholder">
          <strong>{scene.title}</strong>
          <p>{scene.body}</p>
          <span>이 장면은 전용 UI 블록으로 구성됩니다.</span>
          <div className="story-actions story-actions-inline">
            <button className="story-text-action" type="button" onClick={onAdvance}>
              개발용으로 건너뛰기
            </button>
          </div>
        </div>
      )
    }

    if (isRagStoryHandoffScene(scene.id)) {
      return (
        <div className="story-placeholder">
          <strong>{scene.title}</strong>
          <p>{scene.body}</p>
          <span>자료 카드 선택 체험은 RAG 페이지에서 이어집니다.</span>
          <div className="story-actions story-actions-inline">
            <button className="story-text-action" type="button" onClick={onMoveToRagExperience}>
              체험하러 가기
            </button>
          </div>
        </div>
      )
    }

    if (scene.sourceId === 'S258') {
      return (
        <div className="story-placeholder">
          <strong>{scene.title}</strong>
          <p>{scene.body}</p>
          <span>정답은 다음 장면에서 정리됩니다.</span>
        </div>
      )
    }

    return (
      <div className="story-placeholder">
        <strong>{scene.title}</strong>
        <p>{scene.body}</p>
        <span>이 장면은 전용 UI 블록으로 구성됩니다.</span>
      </div>
    )
  }

  const renderEvidenceCard = () => {
    if (!showEvidenceCard) return null

    return <RagStoryEvidenceCard profile={storyProfile} />
  }

  const dialogueBody = showPlaceholder ? renderPlaceholder() : <StoryDialogue scene={scene} showSpeaker={!ragSpeakerDialogue} />

  const dialogueExtras = (
    <>
      {renderEvidenceCard()}
      {lastFeedback && scene.kind === 'result' ? (
        <AiMissionFeedback tone="hint" label="선택 결과">
          {lastFeedback}
        </AiMissionFeedback>
      ) : null}
      {scene.choices ? <StoryChoice choices={scene.choices} onSelect={onSelectChoice} /> : null}
    </>
  )

  if (scene.kind === 'dialogue' && ragSpeakerDialogue && !showPlaceholder) {
    const dialogueProps = {
      characterName: ragSpeakerDialogue.characterName,
      characterImageSrc: ragSpeakerDialogue.characterImageSrc,
      advanceDisabled,
      advanceLabel: showAdvanceAction ? advanceLabel : undefined,
      canAdvance: canAdvanceDialogue,
      panelClassName,
      onAdvance,
    }

    if (ragSpeakerDialogue.position === 'left') {
      return (
        <StoryCharacterDialogueLeft {...dialogueProps}>
          {dialogueBody}
          {dialogueExtras}
        </StoryCharacterDialogueLeft>
      )
    }

    return (
      <StoryCharacterDialogueRight {...dialogueProps}>
        {dialogueBody}
        {dialogueExtras}
      </StoryCharacterDialogueRight>
    )
  }

  return (
    <StoryDialoguePanel
      advanceDisabled={advanceDisabled}
      advanceLabel={showAdvanceAction ? advanceLabel : undefined}
      canAdvance={canAdvanceDialogue}
      className={panelClassName}
      onAdvance={onAdvance}
    >
      {dialogueBody}
      {dialogueExtras}
    </StoryDialoguePanel>
  )
}
