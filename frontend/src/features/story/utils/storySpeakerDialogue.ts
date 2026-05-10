import { getMnistSceneSpeakerPortrait } from '../mnist/utils/mnistSpeakerPortrait'
import type { StoryCharacter, StoryScene } from '../types'
import { resolveStoryCharacterPortrait } from './storyCharacterPortrait'

type StorySpeakerDialoguePosition = 'left' | 'right'

type StorySpeakerDialogueConfig = {
  characterName: string
  characterImageSrc?: string
  position: StorySpeakerDialoguePosition
}

function isCharacterDialoguePosition(position: StoryCharacter['position']): position is StorySpeakerDialoguePosition {
  return position === 'left' || position === 'right'
}

export function getStorySpeakerDialogueConfig(scene: StoryScene): StorySpeakerDialogueConfig | null {
  if (scene.kind !== 'dialogue') return null

  const speakingCharacter = scene.characters?.find((character) => character.speaking)
  if (!speakingCharacter || !isCharacterDialoguePosition(speakingCharacter.position)) {
    return null
  }

  const mnistOverride = getMnistSceneSpeakerPortrait(scene, speakingCharacter.name)

  return {
    characterName: speakingCharacter.name,
    characterImageSrc:
      mnistOverride ??
      resolveStoryCharacterPortrait({
        portraitKey: speakingCharacter.portraitKey,
        characterName: speakingCharacter.name,
      }),
    position: speakingCharacter.position,
  }
}
