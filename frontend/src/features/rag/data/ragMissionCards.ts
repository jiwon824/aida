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
    description: '주민 등록에 필요한 정보가 적힌 카드',
    details: ['이름', '좋아하는 색', '좋아하는 음식'],
    helperText: '정확한 본인 확인에 사용할 수 있는 자료예요.',
  },
  {
    id: 'rumor',
    title: '소문 카드',
    description: '누가 말했는지 알 수 없는 이야기',
    details: ['출처 없음', '확인되지 않은 말'],
    helperText: '확인되지 않은 자료는 AI가 틀린 답을 만들 수 있어요.',
  },
  {
    id: 'empty',
    title: '빈 카드',
    description: '아직 아무 정보도 적혀 있지 않은 카드',
    details: ['정보 없음'],
    helperText: '자료가 비어 있으면 AI도 정확히 답하기 어려워요.',
  },
]

export function getRagMissionCard(cardType: RagSourceCardType): RagMissionCard {
  const card = RAG_MISSION_CARDS.find((item) => item.id === cardType)

  if (!card) {
    throw new Error(`Unknown RAG mission card type: ${cardType}`)
  }

  return card
}
