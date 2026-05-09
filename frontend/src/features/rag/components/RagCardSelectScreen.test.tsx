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
    expect(html).toContain('AI가 볼 자료를 찾아왔어요!')
    expect(html).toContain('다음')
    expect(html).not.toContain('rag-player-guide')
  })

  it('renders the resident detail card after selection is enabled with a selected card', () => {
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

    expect(html).toContain('rag-card-detail type-resident')
    expect(html).not.toContain('rag-player-guide')
    expect(html).toContain('type-resident selected compact')
    expect(html).toContain('aria-pressed="true"')
    expect(html).toContain('이 카드는')
    expect(html).toContain('이 카드 선택하기')
  })

  it('renders rumor and empty detail cards without the old confirm copy', () => {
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

    expect(rumorHtml).toContain('rag-card-detail type-rumor')
    expect(emptyHtml).toContain('rag-card-detail type-empty')
    expect(rumorHtml).toContain('진짜인지')
    expect(emptyHtml).toContain('아직 아무 자료도 없는 카드예요')
    expect(rumorHtml).not.toContain('이 자료로 확인하기')
    expect(emptyHtml).not.toContain('이 자료로 확인하기')
  })

  it('disables the detail select button while submitting', () => {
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

    expect(html).toContain('rag-card-detail-select type-resident')
    expect(html).toContain('disabled=""')
    expect(html).toContain('확인 중')
  })
})
