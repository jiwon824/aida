import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { MOCK_RAG_MISSION_RESPONSE } from '../data/mockRagMissionResponse'
import RagCardFeedbackScreen from './RagCardFeedbackScreen'

const residentProfile = {
  nickname: 'yeaji',
  favoriteColor: '파란색',
  favoriteFood: '샌드위치',
}

describe('RagCardFeedbackScreen', () => {
  it('shows an advance button before the final resident-card dialogue', () => {
    const html = renderToStaticMarkup(
      <RagCardFeedbackScreen
        selectedCard="resident"
        scanPhase="done"
        residentProfile={residentProfile}
        candidateCards={[]}
        answerStatus="success"
        answer={MOCK_RAG_MISSION_RESPONSE.answer}
        errorMessage=""
        dialogIndex={0}
        onAdvanceDialog={vi.fn()}
        onGoEvidence={vi.fn()}
        onRetryAsk={vi.fn()}
        onRetrySelection={vi.fn()}
      />,
    )

    expect(html).toContain('카드에서 답을 찾았어요!')
    expect(html).toContain('story-text-action')
    expect(html).toContain('다음')
    expect(html).toContain('파란색')
    expect(html).toContain('샌드위치')
  })

  it('shows the evidence action on the final resident-card dialogue', () => {
    const html = renderToStaticMarkup(
      <RagCardFeedbackScreen
        selectedCard="resident"
        scanPhase="done"
        residentProfile={residentProfile}
        candidateCards={[]}
        answerStatus="success"
        answer={MOCK_RAG_MISSION_RESPONSE.answer}
        errorMessage=""
        dialogIndex={1}
        onAdvanceDialog={vi.fn()}
        onGoEvidence={vi.fn()}
        onRetryAsk={vi.fn()}
        onRetrySelection={vi.fn()}
      />,
    )

    expect(html).toContain('AI가 어떤 자료를 보고 말했는지 확인해보자!')
    expect(html).toContain('rag-action-button evidence-button')
    expect(html).toContain('근거 보기')
  })

  it('renders real candidate cards in the database search phase', () => {
    const html = renderToStaticMarkup(
      <RagCardFeedbackScreen
        selectedCard="resident"
        scanPhase="searching-db"
        residentProfile={residentProfile}
        candidateCards={[
          {
            cardId: 'villager-minjun',
            cardType: 'VILLAGER_CARD',
            ownerType: 'VILLAGER',
            ownerName: '민준',
            title: '주민 카드',
            rawText: '민준이는 김치볶음밥을 보면 기분이 좋아져.',
            items: [],
          },
        ]}
        answerStatus="loading"
        answer=""
        errorMessage=""
        dialogIndex={0}
        onAdvanceDialog={vi.fn()}
        onGoEvidence={vi.fn()}
        onRetryAsk={vi.fn()}
        onRetrySelection={vi.fn()}
      />,
    )

    expect(html).toContain('답하기 전에')
    expect(html).toContain('먼저 자료')
    expect(html).toContain('민준')
    expect(html).toContain('rag5-book-card target')
  })

  it('renders invalid-card feedback for rumor cards', () => {
    const html = renderToStaticMarkup(
      <RagCardFeedbackScreen
        selectedCard="rumor"
        scanPhase="done"
        residentProfile={residentProfile}
        candidateCards={[]}
        answerStatus="idle"
        answer=""
        errorMessage=""
        dialogIndex={0}
        onAdvanceDialog={vi.fn()}
        onGoEvidence={vi.fn()}
        onRetryAsk={vi.fn()}
        onRetrySelection={vi.fn()}
      />,
    )

    expect(html).toContain('소문 카드에는')
    expect(html).toContain('확인되지 않은 자료를 사용하면 답이 틀릴 수 있어!')
    expect(html).toContain('다시 고르기')
  })
})
