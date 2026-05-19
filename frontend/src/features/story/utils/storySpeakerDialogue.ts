import { getMnistSceneSpeakerPortraitConfig } from '../mnist/utils/mnistSpeakerPortrait'
import townEntryAiFailureFrame1Src from '@/assets/images/story/intro/town_entry_ai_failure_1.webp'
import townEntryAiSrc from '@/assets/images/story/intro/town_entry_ai.webp'
// import cappyDeliveryPortraitSrc from '@/assets/sprites/story/rag/cappy_delivery_portrait.webp'
// import cappyDeliveryRunFrame1Src from '@/assets/sprites/story/rag/cappy_delivery_run_1.webp'
import cappyDeliveryPortraitSrc from '@/assets/sprites/characters/portraits/cappy_delivery_portrait.webp'
import cappyDeliveryRunFrame1Src from '@/assets/sprites/characters/portraits/cappy_delivery_run_1.webp'
import type { StoryCharacter, StoryScene } from '../types'
import { getPlayerCharacterAssets, getPlayerCharacterPortraitClassName } from './playerCharacterAssets'
import { resolveStoryCharacterPortrait } from './storyCharacterPortrait'

type StorySpeakerDialoguePosition = 'left' | 'right'

type StorySpeakerDialogueConfig = {
  characterName: string
  characterImageSrc?: string
  portraitClassName?: string
  portraitBottomOffset?: string
  position: StorySpeakerDialoguePosition
}

const CAPPY_CHARACTER_NAME = '카피'
const PLAYER_CHARACTER_NAME = '플레이어'

const GUIDE_AI_CHARACTER_NAME = '\uC544\uC774'

function isCharacterDialoguePosition(position: StoryCharacter['position']): position is StorySpeakerDialoguePosition {
  return position === 'left' || position === 'right'
}

function isOnboardingCappyDeliveryDialogue(scene: StoryScene, character: StoryCharacter) {
  if (!isCappyCharacter(character)) {
    return false
  }

  const sourceNumber = Number((scene.sourceId ?? '').replace(/^S/, ''))

  return sourceNumber >= 13 && sourceNumber <= 49
}

function isOnboardingCappyRunningDialogue(scene: StoryScene, character: StoryCharacter) {
  if (!isCappyCharacter(character)) {
    return false
  }

  return scene.sourceId === 'S049'
}

function isOnboardingPlayerConfusedDialogue(scene: StoryScene, character: StoryCharacter) {
  if (character.id !== PLAYER_CHARACTER_NAME && character.name !== PLAYER_CHARACTER_NAME) {
    return false
  }

  return scene.sourceId === 'S022'
}

function isOnboardingScene(scene: StoryScene) {
  return scene.id.startsWith('onboarding-')
}

function getOnboardingSourceNumber(scene: StoryScene) {
  const sourceNumber = Number((scene.sourceId ?? '').replace(/^S/, ''))
  return Number.isNaN(sourceNumber) ? null : sourceNumber
}

function isCappyCharacter(character: StoryCharacter) {
  return character.id === 'cappy' || character.id === CAPPY_CHARACTER_NAME || character.name === CAPPY_CHARACTER_NAME
}

function isPlayerCharacter(character: StoryCharacter) {
  return character.id === PLAYER_CHARACTER_NAME || character.name === PLAYER_CHARACTER_NAME
}

function isGuideAiCharacter(character: StoryCharacter) {
  return character.id === GUIDE_AI_CHARACTER_NAME || character.name === GUIDE_AI_CHARACTER_NAME
}

function isOnboardingRegistrationGuideDialogue(scene: StoryScene, character: StoryCharacter) {
  if (!isOnboardingScene(scene) || isCappyCharacter(character) || isPlayerCharacter(character) || isGuideAiCharacter(character)) {
    return false
  }

  const sourceNumber = getOnboardingSourceNumber(scene)
  return sourceNumber !== null && sourceNumber >= 18 && sourceNumber <= 49
}

function isOnboardingBrokenRegistrationGuideDialogue(scene: StoryScene, character: StoryCharacter) {
  if (!isOnboardingRegistrationGuideDialogue(scene, character)) {
    return false
  }

  const sourceNumber = getOnboardingSourceNumber(scene)
  return sourceNumber !== null && sourceNumber >= 26 && sourceNumber <= 49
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

  if (imageFacesRight) {
    return shouldMirror
      ? 'onboarding-player-portrait onboarding-player-curious-portrait onboarding-player-portrait-mirror'
      : 'onboarding-player-portrait onboarding-player-curious-portrait'
  }

  return shouldMirror
    ? 'onboarding-player-portrait onboarding-player-default-portrait onboarding-player-portrait-mirror'
    : 'onboarding-player-portrait onboarding-player-default-portrait'
}

function getStorySpeakerPortraitClass(
  scene: StoryScene,
  character: StoryCharacter,
  position: StorySpeakerDialoguePosition,
  selectedCharacterId?: number | null,
) {
  const playerCharacterClassName = isPlayerCharacter(character)
    ? getPlayerCharacterPortraitClassName(selectedCharacterId)
    : undefined

  if (isOnboardingCappyDeliveryDialogue(scene, character)) {
    return 'onboarding-cappy-delivery-portrait'
  }

  if (isOnboardingScene(scene) && isGuideAiCharacter(character)) {
    return 'onboarding-ai-dialogue-portrait'
  }

  if (isOnboardingBrokenRegistrationGuideDialogue(scene, character)) {
    return 'onboarding-entry-ai-portrait onboarding-entry-ai-portrait-idle onboarding-entry-ai-portrait-failure'
  }

  if (isOnboardingRegistrationGuideDialogue(scene, character)) {
    return 'onboarding-entry-ai-portrait onboarding-entry-ai-portrait-idle'
  }

  return [
    getOnboardingPlayerPortraitClass(scene, character, position),
    playerCharacterClassName,
  ].filter(Boolean).join(' ') || undefined
}

export function getStorySpeakerDialogueConfig(
  scene: StoryScene,
  selectedCharacterId?: number | null,
): StorySpeakerDialogueConfig | null {
  if (scene.kind !== 'dialogue') return null

  const speakingCharacter = scene.characters?.find((character) => character.speaking)
  if (!speakingCharacter || !isCharacterDialoguePosition(speakingCharacter.position)) {
    return null
  }

  const mnistOverride = getMnistSceneSpeakerPortraitConfig(scene, speakingCharacter.name, selectedCharacterId)
  const cappyDeliveryOverride = isOnboardingCappyDeliveryDialogue(scene, speakingCharacter)
  const cappyRunningOverride = isOnboardingCappyRunningDialogue(scene, speakingCharacter)
  const playerConfusedOverride = isOnboardingPlayerConfusedDialogue(scene, speakingCharacter)
  const onboardingGuideAiOverride = isOnboardingScene(scene) && isGuideAiCharacter(speakingCharacter)
  const onboardingPlayerIdleOverride =
    isOnboardingScene(scene) && isPlayerCharacter(speakingCharacter) && !playerConfusedOverride
  const onboardingRegistrationGuideOverride = isOnboardingRegistrationGuideDialogue(scene, speakingCharacter)
  const onboardingBrokenRegistrationGuideOverride = isOnboardingBrokenRegistrationGuideDialogue(scene, speakingCharacter)
  const playerAssets = getPlayerCharacterAssets(selectedCharacterId)

  return {
    characterName: speakingCharacter.name,
    characterImageSrc:
      mnistOverride?.imageSrc ??
      (playerConfusedOverride ? playerAssets.curiousPortrait : undefined) ??
      (onboardingPlayerIdleOverride ? playerAssets.idlePortrait : undefined) ??
      (cappyRunningOverride ? cappyDeliveryRunFrame1Src : undefined) ??
      (cappyDeliveryOverride ? cappyDeliveryPortraitSrc : undefined) ??
      (onboardingBrokenRegistrationGuideOverride ? townEntryAiFailureFrame1Src : undefined) ??
      (onboardingRegistrationGuideOverride ? townEntryAiSrc : undefined) ??
      resolveStoryCharacterPortrait({
        portraitKey: speakingCharacter.portraitKey,
        characterName: speakingCharacter.name,
        selectedCharacterId,
      }),
    position: speakingCharacter.position,
    portraitClassName:
      mnistOverride?.portraitClassName ??
      getStorySpeakerPortraitClass(scene, speakingCharacter, speakingCharacter.position, selectedCharacterId),
    portraitBottomOffset:
      mnistOverride?.portraitBottomOffset ??
      (cappyDeliveryOverride ? '-60px' : undefined) ??
      (onboardingGuideAiOverride ? '-80px' : undefined) ??
      (playerConfusedOverride ? '-90px' : undefined) ??
      (isOnboardingScene(scene) && isPlayerCharacter(speakingCharacter) ? '-85px' : undefined) ??
      (onboardingRegistrationGuideOverride ? '-130px' : undefined),
  }
}
