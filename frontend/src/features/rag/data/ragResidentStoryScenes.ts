import type { RagResidentStorySceneId } from '../types'
import type { MockResidentProfile } from './mockResidentProfile'

export type RagResidentStorySpeaker = 'player' | 'hoho' | 'office-ai' | 'narration'

export type RagResidentStoryCharacter = 'player' | 'hoho' | 'office-ai'

export type RagResidentStoryScene = {
  id: RagResidentStorySceneId
  speaker: RagResidentStorySpeaker
  activeCharacter: RagResidentStoryCharacter
  text: (profile: MockResidentProfile) => string
  topText?: (profile: MockResidentProfile) => string
  ctaLabel: string
  showEvidenceButton: boolean
  isRegistrationEffect?: boolean
}

const nextLabel = '다음'

export const RAG_RESIDENT_STORY_SCENES: RagResidentStoryScene[] = [
  {
    id: 'S224',
    speaker: 'player',
    activeCharacter: 'office-ai',
    text: () => '주민 카드!',
    topText: () => '주민 카드!',
    ctaLabel: nextLabel,
    showEvidenceButton: true,
  },
  {
    id: 'S225',
    speaker: 'hoho',
    activeCharacter: 'hoho',
    text: () => '맞아요. 본인 확인에는 직접 등록한 주민 카드가 가장 정확해요.',
    ctaLabel: nextLabel,
    showEvidenceButton: true,
  },
  {
    id: 'S226',
    speaker: 'narration',
    activeCharacter: 'hoho',
    text: () => '호호가 주민 카드를 주민등록 책에 옮겨 적는다. 빈 페이지가 학생 정보로 채워지며 빛난다.',
    ctaLabel: nextLabel,
    showEvidenceButton: true,
    isRegistrationEffect: true,
  },
  {
    id: 'S227',
    speaker: 'hoho',
    activeCharacter: 'hoho',
    text: () => '자, 이제 다시 확인해볼게요.',
    ctaLabel: nextLabel,
    showEvidenceButton: true,
  },
  {
    id: 'S228',
    speaker: 'office-ai',
    activeCharacter: 'office-ai',
    text: () => '어디 보자...',
    ctaLabel: nextLabel,
    showEvidenceButton: true,
  },
  {
    id: 'S229',
    speaker: 'office-ai',
    activeCharacter: 'office-ai',
    text: () => '주민등록 책에서 찾았어요.',
    ctaLabel: nextLabel,
    showEvidenceButton: true,
  },
  {
    id: 'S230',
    speaker: 'office-ai',
    activeCharacter: 'office-ai',
    text: (profile) => `당신은 ${profile.nickname}님이시네요.`,
    ctaLabel: nextLabel,
    showEvidenceButton: true,
  },
  {
    id: 'S231',
    speaker: 'office-ai',
    activeCharacter: 'office-ai',
    text: (profile) =>
      `좋아하는 색깔은 ${profile.favoriteColor}, 좋아하는 음식은 ${profile.favoriteFood} 맞으시죠?`,
    ctaLabel: nextLabel,
    showEvidenceButton: true,
  },
  {
    id: 'S232',
    speaker: 'player',
    activeCharacter: 'hoho',
    text: () => '맞아!',
    topText: () => '맞아!',
    ctaLabel: '근거 확인하기',
    showEvidenceButton: true,
  },
]

export function getRagResidentStorySceneText(
  scene: RagResidentStoryScene,
  profile: MockResidentProfile,
): string {
  return scene.text(profile)
}

export function getRagResidentStorySceneTopText(
  scene: RagResidentStoryScene,
  profile: MockResidentProfile,
): string {
  return scene.topText?.(profile) ?? scene.text(profile)
}

export function getLastRagResidentStorySceneIndex(): number {
  return RAG_RESIDENT_STORY_SCENES.length - 1
}
