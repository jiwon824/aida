import type { StoryScene } from '../types'

export type OnboardingVisualTone = 'bright' | 'fading' | 'grey'
export type OnboardingVisualPlace = 'town' | 'animal-shelter' | 'post-office' | 'town-office' | 'entry' | 'registration'
export type OnboardingVisualScenario = 'town' | 'pet' | 'mnist' | 'rag' | 'entry' | 'registration'
export type OnboardingCappyPose = 'none' | 'run' | 'alert' | 'idle'
export type OnboardingSpeechBubbleAnchor = 'animal-ai' | 'post-ai' | 'resident' | 'office-ai'
export type OnboardingResident = 'none' | 'nami' | 'wonni' | 'hoho'

export type OnboardingSpeechBubble = {
  id: string
  anchor: OnboardingSpeechBubbleAnchor
  text: string
}

export type OnboardingVisualLayout = {
  place: OnboardingVisualPlace
  scenario: OnboardingVisualScenario
  resident: OnboardingResident
  tone: OnboardingVisualTone
  cappy: OnboardingCappyPose
  showPlayer: boolean
  showGuideChild: boolean
  showLetters: boolean
  speechBubbles: OnboardingSpeechBubble[]
}

export const ONBOARDING_VISUAL_BEAT_AUTO_ADVANCE_MS = 1400
export const ONBOARDING_COLOR_LOSS_AUTO_ADVANCE_MS = 3600
const STRANGE_AI_VISUAL_BEAT_SOURCE_IDS = ['S006', 'S007', 'S008'] as const
const VISUAL_BEAT_SOURCE_IDS = new Set<string>(STRANGE_AI_VISUAL_BEAT_SOURCE_IDS)
export const ONBOARDING_STRANGE_AI_NARRATION =
  '그런데 어느 날부터… AI 친구들의 말이 자꾸 이상해지기 시작했어.'

export const ONBOARDING_RESIDENTS_TRUSTED_AI_NARRATION =
  '주민들은 AI 말을 그대로 믿었다가 자꾸 곤란해졌어.'

const BUBBLES_BY_SOURCE_ID: Partial<Record<string, OnboardingSpeechBubble[]>> = {
  S006: [
    {
      id: 'animal-ai-cat',
      anchor: 'animal-ai',
      text: '이 친구는 고양이일 가능성이 높습니다!',
    },
  ],
  S007: [
    {
      id: 'post-ai-address',
      anchor: 'post-ai',
      text: '이 편지는 1번지로 갑니다!',
    },
    {
      id: 'wrong-address-resident',
      anchor: 'resident',
      text: '아니, 7번지인데요!',
    },
  ],
  S008: [
    {
      id: 'office-ai-color',
      anchor: 'office-ai',
      text: '빨간색을 좋아하시죠?',
    },
    {
      id: 'office-resident',
      anchor: 'resident',
      text: '전혀 아닌데요...?',
    },
  ],
}

function getSourceNumber(scene: StoryScene) {
  const sourceId = scene.sourceId ?? scene.id
  if (!sourceId.startsWith('S')) return null

  const sourceNumber = Number(sourceId.slice(1))
  return Number.isNaN(sourceNumber) ? null : sourceNumber
}

function getPlace(scene: StoryScene): OnboardingVisualPlace {
  const sourceId = scene.sourceId ?? scene.id
  const sourceNumber = getSourceNumber(scene)

  if (sourceId === 'S006') return 'animal-shelter'
  if (sourceId === 'S007') return 'post-office'
  if (sourceId === 'S008') return 'town-office'
  if (sourceNumber !== null && sourceNumber >= 18) return 'registration'
  if (sourceNumber !== null && sourceNumber >= 12) return 'entry'
  return 'town'
}

function getScenario(scene: StoryScene): OnboardingVisualScenario {
  const sourceId = scene.sourceId ?? scene.id
  const place = getPlace(scene)

  if (sourceId === 'S006') return 'pet'
  if (sourceId === 'S007') return 'mnist'
  if (sourceId === 'S008') return 'rag'
  if (place === 'entry') return 'entry'
  if (place === 'registration') return 'registration'
  return 'town'
}

function getResident(scene: StoryScene): OnboardingResident {
  const sourceId = scene.sourceId ?? scene.id

  if (sourceId === 'S006') return 'nami'
  if (sourceId === 'S007') return 'wonni'
  if (sourceId === 'S008') return 'hoho'
  return 'none'
}

function getTone(scene: StoryScene): OnboardingVisualTone {
  const sourceNumber = getSourceNumber(scene)
  if (sourceNumber !== null && sourceNumber >= 9 && sourceNumber <= 11) return 'grey'
  if (sourceNumber !== null && sourceNumber >= 3 && sourceNumber <= 8) return 'fading'
  return 'bright'
}

function getCappyPose(scene: StoryScene): OnboardingCappyPose {
  const sourceNumber = getSourceNumber(scene)
  if (sourceNumber === null || sourceNumber < 12) return 'none'
  if (sourceNumber >= 50) return 'none'
  if (sourceNumber === 12) return 'run'
  if (sourceNumber >= 13 && sourceNumber <= 17) return 'alert'
  return 'idle'
}

function shouldShowPlayer(scene: StoryScene) {
  const sourceNumber = getSourceNumber(scene)
  return sourceNumber !== null && sourceNumber >= 12
}

function shouldShowGuideChild(scene: StoryScene) {
  const sourceNumber = getSourceNumber(scene)
  return sourceNumber !== null && sourceNumber >= 50
}

export function getOnboardingVisualLayout(scene: StoryScene): OnboardingVisualLayout {
  const sourceId = scene.sourceId ?? scene.id

  return {
    place: getPlace(scene),
    scenario: getScenario(scene),
    resident: getResident(scene),
    tone: getTone(scene),
    cappy: getCappyPose(scene),
    showPlayer: shouldShowPlayer(scene),
    showGuideChild: shouldShowGuideChild(scene),
    showLetters: false,
    speechBubbles: BUBBLES_BY_SOURCE_ID[sourceId] ?? [],
  }
}

export function shouldRenderOnboardingSceneAsVisualBeat(scene: StoryScene) {
  return VISUAL_BEAT_SOURCE_IDS.has(scene.sourceId ?? scene.id)
}

export function getOnboardingVisualBeatNarration(scene: StoryScene, stepIndex = 0) {
  if (!shouldRenderOnboardingSceneAsVisualBeat(scene)) return null
  return stepIndex >= STRANGE_AI_VISUAL_BEAT_SOURCE_IDS.length
    ? ONBOARDING_RESIDENTS_TRUSTED_AI_NARRATION
    : ONBOARDING_STRANGE_AI_NARRATION
}

export function getOnboardingVisualBeatSourceIds(scene: StoryScene) {
  return (scene.sourceId ?? scene.id) === 'S006'
    ? [...STRANGE_AI_VISUAL_BEAT_SOURCE_IDS]
    : []
}

export function getOnboardingVisualBeatStepCount(scene: StoryScene) {
  return (scene.sourceId ?? scene.id) === 'S006'
    ? STRANGE_AI_VISUAL_BEAT_SOURCE_IDS.length + 1
    : getOnboardingVisualBeatSourceIds(scene).length
}

export function shouldSkipOnboardingVisualBeatInPlayback(scene: StoryScene) {
  const sourceId = scene.sourceId ?? scene.id
  return sourceId === 'S007' || sourceId === 'S008' || sourceId === 'S010'
}
