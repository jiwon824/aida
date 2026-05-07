import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { RAG_MISSION_CARDS } from '../data/ragMissionCards'
import RagCardSelectScreen from './RagCardSelectScreen'

describe('RagCardSelectScreen', () => {
  it('renders preview cards before selection is enabled', () => {
    const html = renderToStaticMarkup(
      <RagCardSelectScreen
        selectedCard={null}
        isSelectionEnabled={false}
        onEnableSelection={vi.fn()}
        onSelectCard={vi.fn()}
        onConfirmInvalidCard={vi.fn()}
        onSelectResidentCardAndAsk={vi.fn()}
      />,
    )

    for (const card of RAG_MISSION_CARDS) {
      expect(html).toContain(card.title)
    }

    expect(html).toContain('rag-card-select-grid is-preview')
    expect(html).toContain('disabled=""')
    expect(html).toContain('호호')
    expect(html).toContain('AI가 정확히 답하려면 어떤 자료가 필요할까요?')
    expect(html).toContain('다음')
    expect(html).not.toContain('rag-player-guide')
  })

  it('renders selectable cards without the player guide after selection is enabled', () => {
    const html = renderToStaticMarkup(
      <RagCardSelectScreen
        selectedCard="resident"
        isSelectionEnabled
        onEnableSelection={vi.fn()}
        onSelectCard={vi.fn()}
        onConfirmInvalidCard={vi.fn()}
        onSelectResidentCardAndAsk={vi.fn()}
      />,
    )

    expect(html).toContain('rag-card-select-grid is-selectable')
    expect(html).not.toContain('rag-player-guide')
    expect(html).toContain('type-resident selected')
    expect(html).toContain('aria-pressed="true"')
    expect(html).toContain('정확한 본인 확인을 하려면 어떤 자료를 넣어야 할까요?')
    expect(html).not.toContain('이 자료로 확인하기')
  })

  it('marks rumor and empty selections without a separate confirm button', () => {
    const rumorHtml = renderToStaticMarkup(
      <RagCardSelectScreen
        selectedCard="rumor"
        isSelectionEnabled
        onEnableSelection={vi.fn()}
        onSelectCard={vi.fn()}
        onConfirmInvalidCard={vi.fn()}
        onSelectResidentCardAndAsk={vi.fn()}
      />,
    )
    const emptyHtml = renderToStaticMarkup(
      <RagCardSelectScreen
        selectedCard="empty"
        isSelectionEnabled
        onEnableSelection={vi.fn()}
        onSelectCard={vi.fn()}
        onConfirmInvalidCard={vi.fn()}
        onSelectResidentCardAndAsk={vi.fn()}
      />,
    )

    expect(rumorHtml).toContain('type-rumor selected')
    expect(emptyHtml).toContain('type-empty selected')
    expect(rumorHtml).not.toContain('이 자료로 확인하기')
    expect(emptyHtml).not.toContain('이 자료로 확인하기')
  })

  it('disables cards while submitting', () => {
    const html = renderToStaticMarkup(
      <RagCardSelectScreen
        selectedCard="resident"
        isSelectionEnabled
        isSubmitting
        onEnableSelection={vi.fn()}
        onSelectCard={vi.fn()}
        onConfirmInvalidCard={vi.fn()}
        onSelectResidentCardAndAsk={vi.fn()}
      />,
    )

    expect(html).toContain('rag-source-card type-resident selected disabled')
    expect(html).toContain('disabled=""')
  })
})
