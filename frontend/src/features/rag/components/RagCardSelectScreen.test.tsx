import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { RAG_MISSION_CARDS } from '../data/ragMissionCards'
import RagCardSelectScreen from './RagCardSelectScreen'

describe('RagCardSelectScreen', () => {
  it('renders all source cards and disables confirm when nothing is selected', () => {
    const html = renderToStaticMarkup(
      <RagCardSelectScreen
        selectedCard={null}
        onSelectCard={vi.fn()}
        onConfirmInvalidCard={vi.fn()}
        onSelectResidentCardAndAsk={vi.fn()}
      />,
    )

    for (const card of RAG_MISSION_CARDS) {
      expect(html).toContain(card.title)
      expect(html).toContain(card.description)
    }

    expect(html).toContain('자료 카드 목록')
    expect(html).toContain('disabled=""')
    expect(html).not.toContain('data-character="user"')
  })

  it('marks the selected resident card and shows the ask action label', () => {
    const html = renderToStaticMarkup(
      <RagCardSelectScreen
        selectedCard="resident"
        onSelectCard={vi.fn()}
        onConfirmInvalidCard={vi.fn()}
        onSelectResidentCardAndAsk={vi.fn()}
      />,
    )

    expect(html).toContain('type-resident selected')
    expect(html).toContain('aria-pressed="true"')
    expect(html).toContain('AI에게 물어보기')
  })

  it('shows the invalid-card confirm label for rumor and empty selections', () => {
    const rumorHtml = renderToStaticMarkup(
      <RagCardSelectScreen
        selectedCard="rumor"
        onSelectCard={vi.fn()}
        onConfirmInvalidCard={vi.fn()}
        onSelectResidentCardAndAsk={vi.fn()}
      />,
    )
    const emptyHtml = renderToStaticMarkup(
      <RagCardSelectScreen
        selectedCard="empty"
        onSelectCard={vi.fn()}
        onConfirmInvalidCard={vi.fn()}
        onSelectResidentCardAndAsk={vi.fn()}
      />,
    )

    expect(rumorHtml).toContain('이 자료로 확인하기')
    expect(emptyHtml).toContain('이 자료로 확인하기')
  })

  it('disables cards and confirm button while submitting', () => {
    const html = renderToStaticMarkup(
      <RagCardSelectScreen
        selectedCard="resident"
        isSubmitting
        onSelectCard={vi.fn()}
        onConfirmInvalidCard={vi.fn()}
        onSelectResidentCardAndAsk={vi.fn()}
      />,
    )

    expect(html).toContain('확인 중')
    expect(html).toContain('rag-source-card type-resident selected disabled')
    expect(html).toContain('disabled=""')
  })
})
