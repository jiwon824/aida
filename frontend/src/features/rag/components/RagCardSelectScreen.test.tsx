import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { RAG_MISSION_CARDS } from '../data/ragMissionCards'
import RagCardSelectScreen from './RagCardSelectScreen'

describe('RagCardSelectScreen', () => {
  it('renders all source cards and disables confirm when nothing is selected', () => {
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
      expect(html).toContain(card.description)
    }

    expect(html).toContain('자료 카드 목록')
    expect(html).toContain('disabled=""')
    expect(html).toContain('story-character-dialogue left')
    expect(html).toContain('사무소 AI')
    expect(html).toContain('사무소 AI가 참고할 자료가 세 장 있어요.')
    expect(html).toContain('rag-card-select-dialogue')
    expect(html).toContain('rag-source-card type-resident disabled')
    expect(html).toContain('다음')
    expect(html).not.toContain('data-character="ai"')
    expect(html).not.toContain('data-character="hoho"')
    expect(html).not.toContain('data-character="cappy"')
    expect(html).not.toContain('data-character="user"')
  })

  it('marks the selected resident card and shows the ask action label', () => {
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

    expect(html).toContain('type-resident selected')
    expect(html).toContain('aria-pressed="true"')
    expect(html).toContain('이 자료로 확인하기')
    expect(html).toContain('정확한 본인 확인을 하려면 어떤 자료를 넣어야 할까요?')
  })

  it('shows the invalid-card confirm label for rumor and empty selections', () => {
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

    expect(rumorHtml).toContain('이 자료로 확인하기')
    expect(emptyHtml).toContain('이 자료로 확인하기')
  })

  it('disables cards and confirm button while submitting', () => {
    const html = renderToStaticMarkup(
      <RagCardSelectScreen
        selectedCard="resident"
        isSelectionEnabled
        onEnableSelection={vi.fn()}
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
