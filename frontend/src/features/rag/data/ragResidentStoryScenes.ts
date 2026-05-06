import type { RagResidentStorySceneId } from '../types'
import type { MockResidentProfile } from './mockResidentProfile'

export type RagResidentStorySpeaker = 'player' | 'hoho' | 'office-ai'

export type RagResidentStoryCharacter = 'player' | 'hoho' | 'office-ai'

export type RagResidentStoryVisual =
  | 'card-feedback'
  | 'write-to-book'
  | 'ai-reading-book'
  | 'ai-answer'

export type RagResidentStoryScene = {
  id: RagResidentStorySceneId
  speaker: RagResidentStorySpeaker
  activeCharacter: RagResidentStoryCharacter
  visual: RagResidentStoryVisual
  text: (profile: MockResidentProfile) => string
  ctaLabel: string
}

const nextLabel = '다음'

export const RAG_RESIDENT_STORY_SCENES: RagResidentStoryScene[] = [
  {
    id: 'S224',
    speaker: 'player',
    activeCharacter: 'player',
    visual: 'card-feedback',
    text: () => '주민 카드!',
    ctaLabel: nextLabel,
  },
  {
    id: 'S225',
    speaker: 'hoho',
    activeCharacter: 'hoho',
    visual: 'card-feedback',
    text: () => '맞아요. 본인 확인에는 직접 등록한 주민 카드가 가장 정확해요.',
    ctaLabel: nextLabel,
  },
  {
    id: 'S226',
    speaker: 'hoho',
    activeCharacter: 'hoho',
    visual: 'write-to-book',
    text: () => '주민 카드에 적힌 정보를 주민등록 책에 옮겨 적을게요.',
    ctaLabel: nextLabel,
  },
  {
    id: 'S227',
    speaker: 'hoho',
    activeCharacter: 'hoho',
    visual: 'write-to-book',
    text: () => '자료가 생기니까 AI가 확인할 수 있는 근거가 생겼어요.',
    ctaLabel: nextLabel,
  },
  {
    id: 'S228',
    speaker: 'office-ai',
    activeCharacter: 'office-ai',
    visual: 'ai-reading-book',
    text: () => '주민등록 책에서 찾아볼게요.',
    ctaLabel: nextLabel,
  },
  {
    id: 'S229',
    speaker: 'office-ai',
    activeCharacter: 'office-ai',
    visual: 'ai-reading-book',
    text: () => '주민등록 책에서 찾았어요.',
    ctaLabel: nextLabel,
  },
  {
    id: 'S230',
    speaker: 'office-ai',
    activeCharacter: 'office-ai',
    visual: 'ai-answer',
    text: (profile) => `당신은 ${profile.nickname}님이시네요.`,
    ctaLabel: nextLabel,
  },
  {
    id: 'S231',
    speaker: 'office-ai',
    activeCharacter: 'office-ai',
    visual: 'ai-answer',
    text: (profile) =>
      `좋아하는 색깔은 ${profile.favoriteColor}, 좋아하는 음식은 ${profile.favoriteFood} 맞으시죠?`,
    ctaLabel: nextLabel,
  },
  {
    id: 'S232',
    speaker: 'player',
    activeCharacter: 'player',
    visual: 'ai-answer',
    text: () => '맞아!',
    ctaLabel: '근거 확인하기',
  },
]

export function getRagResidentStorySceneText(
  scene: RagResidentStoryScene,
  profile: MockResidentProfile,
): string {
  return scene.text(profile)
}

export function getLastRagResidentStorySceneIndex(): number {
  return RAG_RESIDENT_STORY_SCENES.length - 1
}
