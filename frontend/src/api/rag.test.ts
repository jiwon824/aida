import { beforeEach, describe, expect, it, vi } from 'vitest'

import { request } from '@/api/client'

import {
  fetchRagUserCard,
  generateRagAnswer,
  saveRagUserCard,
  type GenerateRagAnswerResponse,
  type RagInputCard,
} from './rag'

vi.mock('@/api/client', () => ({
  request: vi.fn(),
}))

const requestMock = vi.mocked(request)

const residentCard: RagInputCard = {
  cardId: 'user-pref-1-favorite-food',
  cardType: 'RESIDENT_CARD',
  ownerType: 'USER',
  ownerName: 'aida',
  title: '주민 카드',
  rawText: 'aida는 노란색을 좋아하고, 오므라이스를 좋아해.',
  items: [
    { key: 'nickname', label: '닉네임', value: 'aida' },
    { key: 'favoriteColor', label: '좋아하는 색', value: '노란색' },
    { key: 'favoriteFood', label: '좋아하는 음식', value: '오므라이스' },
  ],
}

describe('rag api', () => {
  beforeEach(() => {
    requestMock.mockReset()
  })

  it('loads the current user resident card', async () => {
    const response = { exists: true, card: residentCard }
    requestMock.mockResolvedValueOnce(response)

    await expect(fetchRagUserCard()).resolves.toBe(response)
    expect(requestMock).toHaveBeenCalledWith('/rag/user-card', {
      method: 'GET',
    })
  })

  it('saves a resident card', async () => {
    const requestBody = {
      favoriteColor: '노란색',
      favoriteFood: '오므라이스',
    }
    const response = { card: residentCard }
    requestMock.mockResolvedValueOnce(response)

    await expect(saveRagUserCard(requestBody)).resolves.toBe(response)
    expect(requestMock).toHaveBeenCalledWith('/rag/user-card', {
      method: 'POST',
      body: JSON.stringify(requestBody),
    })
  })

  it('generates a RAG answer with the user card mode', async () => {
    const requestBody = {
      question: '내가 좋아하는 음식이 뭐야?',
      answerMode: 'WITH_USER_CARD' as const,
    }
    const response: GenerateRagAnswerResponse = {
      answerMode: 'WITH_USER_CARD',
      answer: '주민등록 책에서 찾았어요.',
      candidateCards: [],
      selectedCard: residentCard,
      retrievedSources: [
        { cardId: residentCard.cardId, key: 'nickname', label: '닉네임', value: 'aida' },
        {
          cardId: residentCard.cardId,
          key: 'favoriteColor',
          label: '좋아하는 색',
          value: '노란색',
        },
        {
          cardId: residentCard.cardId,
          key: 'favoriteFood',
          label: '좋아하는 음식',
          value: '오므라이스',
        },
      ],
      usedUserCard: true,
      selectableTexts: ['aida', '오므라이스'],
    }
    requestMock.mockResolvedValueOnce(response)

    await expect(generateRagAnswer(requestBody)).resolves.toBe(response)
    expect(requestMock).toHaveBeenCalledWith('/rag/answer', {
      method: 'POST',
      body: JSON.stringify(requestBody),
    })
  })
})
