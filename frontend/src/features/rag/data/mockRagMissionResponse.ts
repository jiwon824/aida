import type { RagEvidence } from '../types'
import { MOCK_RESIDENT_PROFILE } from './mockResidentProfile'
import type { MockResidentProfile } from './mockResidentProfile'

export type MockRagMissionResponse = {
  answer: string
  evidence: RagEvidence
}

export function createMockRagMissionResponse(
  profile: MockResidentProfile,
): MockRagMissionResponse {
  return {
    answer: [
      '주민 카드에서 찾았어요.',
      `${profile.nickname}님이 맞네요.`,
      `좋아하는 색은 ${profile.favoriteColor}, 좋아하는 음식은 ${profile.favoriteFood}라고 적혀 있어요.`,
    ].join(' '),
    evidence: {
      sourceId: 'resident-card',
      title: '주민 카드',
      fields: [
        {
          key: 'nickname',
          label: '닉네임',
          value: profile.nickname,
          highlighted: true,
        },
        {
          key: 'favoriteColor',
          label: '좋아하는 색',
          value: profile.favoriteColor,
          highlighted: true,
        },
        {
          key: 'favoriteFood',
          label: '좋아하는 음식',
          value: profile.favoriteFood,
          highlighted: true,
        },
      ],
    },
  }
}

export const MOCK_RAG_MISSION_RESPONSE = createMockRagMissionResponse(MOCK_RESIDENT_PROFILE)
