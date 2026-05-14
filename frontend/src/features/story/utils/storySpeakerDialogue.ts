import { getMnistSceneSpeakerPortrait } from '../mnist/utils/mnistSpeakerPortrait'
import cappyDeliveryPortraitSrc from '@/assets/sprites/story/rag/cappy_delivery_portrait.webp'
import cappyDeliveryRunFrame1Src from '@/assets/sprites/story/rag/cappy_delivery_run_1.webp'
import playerCuriousPortraitSrc from '@/assets/sprites/characters/player/player_curious_1.webp'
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

function isOnboardingCappyRunningDialogue(scene: StoryScene, character: StoryCharacter) {
  if (character.id !== 'cappy' && character.id !== '\uCE74\uD53C' && character.name !== '\uCE74\uD53C') {
    return false
  }

  return scene.sourceId === 'S049'
}

function isOnboardingPlayerConfusedDialogue(scene: StoryScene, character: StoryCharacter) {
  if (character.id !== '\uD50C\uB808\uC774\uC5B4' && character.name !== '\uD50C\uB808\uC774\uC5B4') {
    return false
  }

  return scene.sourceId === 'S022'
}

function isOnboardingScene(scene: StoryScene) {
  return scene.id.startsWith('onboarding-')
}

function isPlayerCharacter(character: StoryCharacter) {
  return character.id === '\uD50C\uB808\uC774\uC5B4' || character.name === '\uD50C\uB808\uC774\uC5B4'
}

function getOnboardingPlayerPortraitClass(
  scene: StoryScene,
  character: StoryCharacter,
  position: StorySpeakerDialoguePosition,
) {
  if (!isOnboardingScene(scene) || !isPlayerCharacter(character)) {
    return undefined
  }

  const imageFacesRight = isOnboardingPlayerConfusedDialogue(scene, character)
  const shouldFaceRight = position === 'left'
  const shouldMirror = imageFacesRight !== shouldFaceRight

  return shouldMirror ? 'onboarding-player-portrait-mirror' : 'onboarding-player-portrait'
}

export function getStorySpeakerDialogueConfig(scene: StoryScene): StorySpeakerDialogueConfig | null {
  if (scene.kind !== 'dialogue') return null

  const speakingCharacter = scene.characters?.find((character) => character.speaking)
  if (!speakingCharacter || !isCharacterDialoguePosition(speakingCharacter.position)) {
    return null
  }

  const mnistOverride = getMnistSceneSpeakerPortrait(scene, speakingCharacter.name)
  const cappyDeliveryOverride = isOnboardingCappyDeliveryDialogue(scene, speakingCharacter)
  const cappyRunningOverride = isOnboardingCappyRunningDialogue(scene, speakingCharacter)
  const playerConfusedOverride = isOnboardingPlayerConfusedDialogue(scene, speakingCharacter)

  return {
    characterName: speakingCharacter.name,
    characterImageSrc:
      mnistOverride ??
      (playerConfusedOverride ? playerCuriousPortraitSrc : undefined) ??
      (cappyRunningOverride ? cappyDeliveryRunFrame1Src : undefined) ??
      (cappyDeliveryOverride ? cappyDeliveryPortraitSrc : undefined) ??
      resolveStoryCharacterPortrait({
        portraitKey: speakingCharacter.portraitKey,
        characterName: speakingCharacter.name,
      }),
    position: speakingCharacter.position,
    portraitClassName: getOnboardingPlayerPortraitClass(scene, speakingCharacter, speakingCharacter.position),
  }
}
