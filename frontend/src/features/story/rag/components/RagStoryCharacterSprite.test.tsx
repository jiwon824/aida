import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import RagStoryCharacterSprite from './RagStoryCharacterSprite'

describe('RagStoryCharacterSprite', () => {
  it('renders the hoho sprite with css variable placement and sprite markers', () => {
    const html = renderToStaticMarkup(
      <RagStoryCharacterSprite
        character={{
          id: 'hoho',
          spriteKey: 'hoho-holding-book-idle',
          animation: 'idle',
          x: '25%',
          y: '25%',
          width: '14%',
          zIndex: 3,
        }}
      />,
    )

    expect(html).toContain('rag-story-character-sprite')
    expect(html).toContain('data-character-id="hoho"')
    expect(html).toContain('data-sprite-key="hoho-holding-book-idle"')
    expect(html).toContain('--rag-character-left:25%')
    expect(html).toContain('--rag-character-bottom:25%')
    expect(html).toContain('--rag-character-width:14%')
    expect(html).toContain('--rag-character-z-index:3')
    expect(html).toContain('rag-story-character-sprite--idle')
    expect(html).toContain('rag-story-character-sprite-viewport')
    expect(html).toContain('rag-story-character-sprite-frame')
    expect(html).toContain('data-frame-index="0"')
    expect(html).toContain('hoho_holding_book_idle_1.png')
  })
})
