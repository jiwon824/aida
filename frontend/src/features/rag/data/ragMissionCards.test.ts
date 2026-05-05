import { describe, expect, it } from 'vitest'

import {
  getRagMissionCard,
  RAG_MISSION_CARDS,
  type RagMissionCard,
} from './ragMissionCards'

describe('ragMissionCards', () => {
  it('defines cards in the mission selection order', () => {
    expect(RAG_MISSION_CARDS.map((card) => card.id)).toEqual(['resident', 'rumor', 'empty'])
  })

  it('returns a card by type', () => {
    expect(getRagMissionCard('resident').title).toBe('주민 카드')
    expect(getRagMissionCard('rumor').helperText).toContain('틀린 답')
    expect(getRagMissionCard('empty').details).toEqual(['정보 없음'])
  })

  it('throws when an unknown card type is requested', () => {
    expect(() => getRagMissionCard('unknown' as RagMissionCard['id'])).toThrow(
      'Unknown RAG mission card type: unknown',
    )
  })
})
