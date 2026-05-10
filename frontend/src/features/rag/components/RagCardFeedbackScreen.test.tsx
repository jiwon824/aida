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
  it('shows a scanned resident card before the final resident answer', () => {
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
    expect(html).toContain('rag-a3-scan-panel found')
    expect(html).toContain('mark class="active"')
  })

  it('shows the evidence action on the final resident-card answer', () => {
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

    expect(html).toContain('저는 이 정보를 찾아보고 답했어요!')
    expect(html).toContain('rag-action-button evidence-button')
    expect(html).toContain('근거 확인하기')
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

    expect(html).toContain('답하기 전에,')
    expect(html).toContain('먼저 자료')
    expect(html).toContain('민준')
    expect(html).toContain('rag5-book-card target')
  })

  it('renders the database search as a sequential evidence scan', () => {
    const html = renderToStaticMarkup(
      <RagCardFeedbackScreen
        selectedCard="resident"
        scanPhase="searching-db"
        residentProfile={residentProfile}
        candidateCards={[]}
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

    expect(html).toContain('답하기 전에,')
    expect(html).toContain('먼저 자료')
    expect(html).toContain('rag5-search-progress')
    expect(html).toContain('rag5-book-scan-line')
    expect(html).toContain('rag5-book-found-glow')
    expect(html).toContain('data-scan-index="1"')
    expect(html).toContain('data-scan-index="2"')
    expect(html).toContain('data-scan-index="3"')
    expect(html).toContain('data-scan-index="4"')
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
    expect(html).toContain('자료가 다르면 답도 달라질 수 있어요!')
    expect(html).toContain('다시 고르기')
  })
})
