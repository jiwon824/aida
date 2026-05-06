import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import RagAnswerScreen from './RagAnswerScreen'

describe('RagAnswerScreen', () => {
  const baseProps = {
    answer: '',
    errorMessage: '',
    onRetryAsk: vi.fn(),
    onGoEvidence: vi.fn(),
    onResetSelection: vi.fn(),
  }

  it('renders loading state without evidence action', () => {
    const html = renderToStaticMarkup(
      <RagAnswerScreen {...baseProps} answerStatus="loading" />,
    )

    expect(html).toContain('답변을 찾는 중')
    expect(html).toContain('AI가 주민 카드에서 답을 찾고 있어.')
    expect(html).not.toContain('근거 보기')
    expect(html).not.toContain('data-character="user"')
  })

  it('renders success answer and evidence action', () => {
    const html = renderToStaticMarkup(
      <RagAnswerScreen {...baseProps} answerStatus="success" answer="주민 카드에서 찾았어요." />,
    )

    expect(html).toContain('답변을 찾았어')
    expect(html).toContain('주민 카드에서 찾았어요.')
    expect(html).toContain('근거 보기')
  })

  it('renders error message with retry and reset actions', () => {
    const html = renderToStaticMarkup(
      <RagAnswerScreen
        {...baseProps}
        answerStatus="error"
        errorMessage="답변을 불러오지 못했어."
      />,
    )

    expect(html).toContain('답변을 불러오지 못했어')
    expect(html).toContain('다시 시도하기')
    expect(html).toContain('자료 다시 선택하기')
    expect(html).not.toContain('근거 보기')
  })

  it('renders idle state without evidence action', () => {
    const html = renderToStaticMarkup(
      <RagAnswerScreen {...baseProps} answerStatus="idle" />,
    )

    expect(html).toContain('답변 준비 중')
    expect(html).toContain('자료를 고르면 AI가 답을 준비할 수 있어.')
    expect(html).not.toContain('근거 보기')
  })
})
