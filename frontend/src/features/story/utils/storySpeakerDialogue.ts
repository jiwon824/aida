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

function isOnboardingCappyArrivalDialogue(scene: StoryScene, characterName: string) {
  if (characterName !== '\uCE74\uD53C') return false

  const sourceNumber = Number((scene.sourceId ?? '').replace(/^S/, ''))

  return sourceNumber >= 13 && sourceNumber <= 17
}

export function getStorySpeakerDialogueConfig(scene: StoryScene): StorySpeakerDialogueConfig | null {
  if (scene.kind !== 'dialogue') return null

  const speakingCharacter = scene.characters?.find((character) => character.speaking)
  if (!speakingCharacter || !isCharacterDialoguePosition(speakingCharacter.position)) {
    return null
  }

  const mnistOverride = getMnistSceneSpeakerPortrait(scene, speakingCharacter.name)
  const cappyArrivalOverride = isOnboardingCappyArrivalDialogue(scene, speakingCharacter.name)

  return {
    characterName: speakingCharacter.name,
    characterImageSrc:
      mnistOverride ??
      (cappyArrivalOverride ? cappyDeliveryPortraitSrc : undefined) ??
      resolveStoryCharacterPortrait({
        portraitKey: speakingCharacter.portraitKey,
        characterName: speakingCharacter.name,
      }),
    portraitClassName: cappyArrivalOverride ? 'story-portrait-cappy-delivery' : undefined,
    position: speakingCharacter.position,
  }
}
