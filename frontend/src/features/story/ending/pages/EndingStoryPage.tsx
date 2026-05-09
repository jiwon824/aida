import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import StoryDialogue from '../../shared/components/StoryDialogue'
import StoryDialoguePanel from '../../shared/components/StoryDialoguePanel'
import {
  StoryCharacterDialogueLeft,
  StoryCharacterDialogueRight,
} from '../../shared/components/StoryCharacterDialogue'
import StoryMiniGameShell from '../../shared/components/StoryMiniGameShell'
import StorySceneFrame from '../../shared/components/StorySceneFrame'
import {
  getEndingStoryScene,
  getInitialEndingStoryScene,
  getNextEndingStorySceneId,
  getPreviousEndingStorySceneId,
} from '../endingStory'
import EndingStoryVisual from '../components/EndingStoryVisual'
import { loadStoryProfileDraft, type StoryProfileDraft } from '../../utils/storyProfileDraft'
import { getStorySpeakerDialogueConfig } from '../../utils/storySpeakerDialogue'
import { shouldAdvanceStoryFromKeyboard } from '../../utils/storyAdvanceInput'
import type { StoryScene } from '../../types'

import '../../shared/story.css'
import '../story-ending.css'

function replaceEndingTokens(value: string, profile: StoryProfileDraft) {
  return value.replaceAll('[닉네임]', profile.nickname)
}

function applyEndingProfile(scene: StoryScene, profile: StoryProfileDraft): StoryScene {
  return {
    ...scene,
    title: replaceEndingTokens(scene.title, profile),
    body: replaceEndingTokens(scene.body, profile),
  }
}

export default function EndingStoryPage() {
  const navigate = useNavigate()
  const [sceneId, setSceneId] = useState(getInitialEndingStoryScene().id)
  const [storyProfile] = useState<StoryProfileDraft>(() => loadStoryProfileDraft())
  const scene = getEndingStoryScene(sceneId)
  const resolvedScene = useMemo(
    () => applyEndingProfile(scene, storyProfile),
    [scene, storyProfile],
  )
  const speakerDialogue = getStorySpeakerDialogueConfig(resolvedScene)
  const canAdvance = resolvedScene.kind !== 'stage'
  const nextSceneId = getNextEndingStorySceneId(resolvedScene.id)
  const advanceLabel = nextSceneId ? '다음' : '마을로 돌아가기'

  const advanceStory = () => {
    if (nextSceneId) {
      setSceneId(nextSceneId)
      return
    }

    navigate('/home', { replace: true })
  }

  const goBack = () => {
    const previousSceneId = getPreviousEndingStorySceneId(resolvedScene.id)
    if (previousSceneId) {
      setSceneId(previousSceneId)
      return
    }

    navigate('/story/rag?phase=ending', { replace: true })
  }

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target instanceof HTMLElement ? event.target.tagName : null
      if (!shouldAdvanceStoryFromKeyboard({ code: event.code, targetTagName: target })) return

      event.preventDefault()
      advanceStory()
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [nextSceneId, resolvedScene.id])

  const dialogueBody = <StoryDialogue scene={resolvedScene} showSpeaker={!speakerDialogue} />

  const dialoguePanel =
    resolvedScene.kind === 'stage' ? null : speakerDialogue?.position === 'right' ? (
      <StoryCharacterDialogueRight
        characterName={speakerDialogue.characterName}
        characterImageSrc={speakerDialogue.characterImageSrc}
        advanceLabel={advanceLabel}
        canAdvance={canAdvance}
        onAdvance={advanceStory}
      >
        {dialogueBody}
      </StoryCharacterDialogueRight>
    ) : speakerDialogue ? (
      <StoryCharacterDialogueLeft
        characterName={speakerDialogue.characterName}
        characterImageSrc={speakerDialogue.characterImageSrc}
        advanceLabel={advanceLabel}
        canAdvance={canAdvance}
        onAdvance={advanceStory}
      >
        {dialogueBody}
      </StoryCharacterDialogueLeft>
    ) : (
      <StoryDialoguePanel
        advanceLabel={advanceLabel}
        canAdvance={canAdvance}
        onAdvance={advanceStory}
      >
        {dialogueBody}
      </StoryDialoguePanel>
    )

  return (
    <main className="story-page">
      <StoryMiniGameShell>
        <button className="story-back-action" type="button" onClick={goBack}>
          {'< 이전'}
        </button>
        <StorySceneFrame
          scene={resolvedScene}
          visual={<EndingStoryVisual scene={resolvedScene} />}
        >
          {dialoguePanel}
          {resolvedScene.kind === 'stage' ? (
            <button
              aria-label="다음 장면으로 진행"
              className="story-scene-advance"
              type="button"
              onClick={advanceStory}
            >
              <span className="story-scene-advance-label">{advanceLabel}</span>
            </button>
          ) : null}
        </StorySceneFrame>
      </StoryMiniGameShell>
    </main>
  )
}
