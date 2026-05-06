import { describe, expect, it } from 'vitest'

import { MOCK_RESIDENT_PROFILE } from './mockResidentProfile'
import {
  createMockRagMissionResponse,
  MOCK_RAG_MISSION_RESPONSE,
} from './mockRagMissionResponse'

describe('mockRagMissionResponse', () => {
  it('creates an answer from a resident profile', () => {
    const response = createMockRagMissionResponse({
      nickname: '테스트',
      favoriteColor: '초록색',
      favoriteFood: '김밥',
    })

    expect(response.answer).toContain('테스트')
    expect(response.answer).toContain('초록색')
    expect(response.answer).toContain('김밥')
    expect(response.answer).toContain('적혀 있어요')
  })

  it('creates evidence fields in profile order', () => {
    const response = createMockRagMissionResponse({
      nickname: '테스트',
      favoriteColor: '초록색',
      favoriteFood: '김밥',
    })

    expect(response.evidence.sourceId).toBe('resident-card')
    expect(response.evidence.title).toBe('주민 카드')
    expect(response.evidence.fields.map((field) => field.key)).toEqual([
      'nickname',
      'favoriteColor',
      'favoriteFood',
    ])
    expect(response.evidence.fields.every((field) => field.highlighted)).toBe(true)
  })

  it('exports the default mock response from the default mock profile', () => {
    expect(MOCK_RAG_MISSION_RESPONSE.answer).toContain(MOCK_RESIDENT_PROFILE.nickname)
    expect(MOCK_RAG_MISSION_RESPONSE.evidence.fields[0]?.value).toBe(
      MOCK_RESIDENT_PROFILE.nickname,
    )
  })
})
