import type { RagSourceCardType } from '../types'

export type RagMissionCard = {
  id: RagSourceCardType
  title: string
  description: string
  details: string[]
  helperText: string
}

export const RAG_MISSION_CARDS: RagMissionCard[] = [
  {
    id: 'resident',
    title: '주민 카드',
    description: '직접 등록한 정보',
    details: ['닉네임', '좋아하는 색', '좋아하는 음식'],
    helperText: '주민등록에 필요한 정보가 적혀 있어요.',
  },
  {
    id: 'rumor',
    title: '소문 카드',
    description: '누가 말한 이야기',
    details: ['출처 없음', '확인되지 않은 말'],
    helperText: '확인되지 않은 자료는 AI가 틀린 답을 만들 수 있어요.',
  },
  {
    id: 'empty',
    title: '빈 카드',
    description: '정보 없음',
    details: ['정보 없음'],
    helperText: '답할 근거가 없는 자료예요.',
  },
]

export function getRagMissionCard(cardType: RagSourceCardType): RagMissionCard {
  const card = RAG_MISSION_CARDS.find((item) => item.id === cardType)

  if (!card) {
    throw new Error(`Unknown RAG mission card type: ${cardType}`)
  }

  return card
}
