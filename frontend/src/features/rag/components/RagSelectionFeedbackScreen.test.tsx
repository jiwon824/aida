import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { getRagFeedbackMessage } from '../data/ragFeedbackMessages'
import RagSelectionFeedbackScreen from './RagSelectionFeedbackScreen'

describe('RagSelectionFeedbackScreen', () => {
  it('renders rumor feedback from data', () => {
    const message = getRagFeedbackMessage('rumor')
    const html = renderToStaticMarkup(
      <RagSelectionFeedbackScreen feedbackType="rumor" onRetry={vi.fn()} />,
    )

    expect(html).toContain(message.title)
    expect(html).toContain(message.description)
    expect(html).toContain('다시 선택하기')
    expect(html).toContain('type-rumor')
    expect(html).not.toContain('data-character="user"')
  })

  it('renders empty feedback from data', () => {
    const message = getRagFeedbackMessage('empty')
    const html = renderToStaticMarkup(
      <RagSelectionFeedbackScreen feedbackType="empty" onRetry={vi.fn()} />,
    )

    expect(html).toContain(message.title)
    expect(html).toContain(message.description)
    expect(html).toContain('type-empty')
    expect(html).not.toContain('data-character="user"')
  })
})
