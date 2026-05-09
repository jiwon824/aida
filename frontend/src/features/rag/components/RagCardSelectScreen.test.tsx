import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { RAG_MISSION_CARDS } from '../data/ragMissionCards'
import RagCardSelectScreen from './RagCardSelectScreen'

function renderScreen(props: Partial<React.ComponentProps<typeof RagCardSelectScreen>> = {}) {
  return renderToStaticMarkup(
    <RagCardSelectScreen
      selectedCard={null}
      isSelectionEnabled={false}
      residentProfile={{
        nickname: 'yeaji',
        favoriteColor: '노란색',
        favoriteFood: '떡볶이',
      }}
      onEnableSelection={vi.fn()}
      onSelectCard={vi.fn()}
      onConfirmInvalidCard={vi.fn()}
      onSelectResidentCardAndAsk={vi.fn()}
      {...props}
    />,
  )
}

describe('RagCardSelectScreen', () => {
  it('renders preview cards before selection is enabled', () => {
    const html = renderScreen()

    for (const card of RAG_MISSION_CARDS) {
      expect(html).toContain(card.title)
    }

    expect(html).toContain('rag-card-select-grid is-preview')
    expect(html).toContain('disabled=""')
    expect(html).toContain('rag-card-preview-hoho-think')
    expect(html).toContain('story-dialogue-text')
    expect(html).not.toContain('story-text-action')
    expect(html).not.toContain('rag-player-guide')
  })

  it('renders the resident detail card after selection is enabled with a selected card', () => {
    const html = renderScreen({
      selectedCard: 'resident',
      isSelectionEnabled: true,
    })

    expect(html).toContain('rag-card-detail type-resident')
    expect(html).not.toContain('rag-player-guide')
    expect(html).toContain('type-resident selected compact')
    expect(html).toContain('aria-pressed="true"')
    expect(html).toContain('rag-card-detail-select type-resident')
  })

  it('renders rumor and empty detail cards', () => {
    const rumorHtml = renderScreen({
      selectedCard: 'rumor',
      isSelectionEnabled: true,
    })
    const emptyHtml = renderScreen({
      selectedCard: 'empty',
      isSelectionEnabled: true,
    })

    expect(rumorHtml).toContain('rag-card-detail type-rumor')
    expect(emptyHtml).toContain('rag-card-detail type-empty')
  })

  it('disables the detail select button while submitting', () => {
    const html = renderScreen({
      selectedCard: 'resident',
      isSelectionEnabled: true,
      isSubmitting: true,
    })

    expect(html).toContain('rag-card-detail-select type-resident')
    expect(html).toContain('disabled=""')
  })
})
