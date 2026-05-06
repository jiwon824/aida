import type {
  GenerateRagAnswerResponse,
  RagInputCard,
  RagRetrievedSource,
} from '@/api/rag'

import type { MockRagMissionResponse } from '../data/mockRagMissionResponse'
import type { RagEvidenceFieldKey, RagResidentProfile } from '../types'

const RESIDENT_SOURCE_ID = 'resident-card'
const RESIDENT_FIELD_KEYS: RagEvidenceFieldKey[] = [
  'nickname',
  'favoriteColor',
  'favoriteFood',
]

export function createResidentProfileFromCard(
  card: RagInputCard | null | undefined,
  fallback: RagResidentProfile,
): RagResidentProfile {
  if (!card) return fallback

  return {
    nickname: getCardItemValue(card, 'nickname') || card.ownerName || fallback.nickname,
    favoriteColor: getCardItemValue(card, 'favoriteColor') || fallback.favoriteColor,
    favoriteFood: getCardItemValue(card, 'favoriteFood') || fallback.favoriteFood,
  }
}

export function createRagMissionResponseFromAnswer(
  response: GenerateRagAnswerResponse,
): MockRagMissionResponse {
  const sourceCard = response.selectedCard
  const fields = getResidentFields(sourceCard, response.retrievedSources)

  return {
    answer: response.answer,
    evidence: {
      sourceId: RESIDENT_SOURCE_ID,
      title: sourceCard.title || '주민 카드',
      fields,
    },
  }
}

function getResidentFields(
  card: RagInputCard,
  retrievedSources: RagRetrievedSource[],
) {
  return RESIDENT_FIELD_KEYS.map((key) => {
    const source = retrievedSources.find((item) => item.key === key)
    const cardItem = card.items.find((item) => item.key === key)

    return {
      key,
      label: source?.label || cardItem?.label || getFallbackLabel(key),
      value: source?.value || cardItem?.value || '',
      highlighted: Boolean(source || cardItem),
    }
  })
}

function getCardItemValue(card: RagInputCard, key: string): string {
  return card.items.find((item) => item.key === key)?.value?.trim() ?? ''
}

function getFallbackLabel(key: RagEvidenceFieldKey): string {
  switch (key) {
    case 'nickname':
      return '닉네임'
    case 'favoriteColor':
      return '좋아하는 색'
    case 'favoriteFood':
      return '좋아하는 음식'
  }
}
