import { getMnistSceneSpeakerPortrait } from '../mnist/utils/mnistSpeakerPortrait'
import cappyDeliveryPortraitSrc from '@/assets/sprites/story/rag/cappy_delivery_portrait.webp'
import type { StoryCharacter, StoryScene } from '../types'
import { resolveStoryCharacterPortrait } from './storyCharacterPortrait'

type StorySpeakerDialoguePosition = 'left' | 'right'

type StorySpeakerDialogueConfig = {
  characterName: string
  characterImageSrc?: string
  portraitClassName?: string
  position: StorySpeakerDialoguePosition
}

function isCharacterDialoguePosition(position: StoryCharacter['position']): position is StorySpeakerDialoguePosition {
  return position === 'left' || position === 'right'
}

function isOnboardingCappyDeliveryDialogue(scene: StoryScene, character: StoryCharacter) {
  if (character.id !== 'cappy' && character.id !== '\uCE74\uD53C' && character.name !== '\uCE74\uD53C') {
    return false
  }

  const sourceNumber = Number((scene.sourceId ?? '').replace(/^S/, ''))

  return sourceNumber >= 13 && sourceNumber <= 49
}

export function getStorySpeakerDialogueConfig(scene: StoryScene): StorySpeakerDialogueConfig | null {
  if (scene.kind !== 'dialogue') return null

  const speakingCharacter = scene.characters?.find((character) => character.speaking)
  if (!speakingCharacter || !isCharacterDialoguePosition(speakingCharacter.position)) {
    return null
  }

  const mnistOverride = getMnistSceneSpeakerPortrait(scene, speakingCharacter.name)
  const cappyDeliveryOverride = isOnboardingCappyDeliveryDialogue(scene, speakingCharacter)

  return {
    characterName: speakingCharacter.name,
    characterImageSrc:
      mnistOverride ??
      (cappyDeliveryOverride ? cappyDeliveryPortraitSrc : undefined) ??
      resolveStoryCharacterPortrait({
        portraitKey: speakingCharacter.portraitKey,
        characterName: speakingCharacter.name,
      }),
    position: speakingCharacter.position,
  }
}
