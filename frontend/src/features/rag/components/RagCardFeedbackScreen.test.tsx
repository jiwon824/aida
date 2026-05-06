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

    expect(html).toContain('이 카드에서 정답을 찾았어요!')
    expect(html).toContain('story-text-action')
    expect(html).toContain('다음')
  })

  it('shows the evidence action on the final resident-card dialogue', () => {
    const html = renderToStaticMarkup(
      <RagCardFeedbackScreen
        selectedCard="resident"
        scanPhase="done"
        residentProfile={residentProfile}
        answerStatus="success"
        answer={MOCK_RAG_MISSION_RESPONSE.answer}
        errorMessage=""
        dialogIndex={2}
        onAdvanceDialog={vi.fn()}
        onGoEvidence={vi.fn()}
        onRetryAsk={vi.fn()}
        onRetrySelection={vi.fn()}
      />,
    )

    expect(html).toContain('수많은 정보 중에서 내 카드를 찾아내는 것')
    expect(html).toContain('rag-action-button')
    expect(html).toContain('다음')
  })
})
