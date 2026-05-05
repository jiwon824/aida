import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import RagCharacterSlot from './RagCharacterSlot'

describe('RagCharacterSlot', () => {
  it('renders character metadata, image source, position, and size classes', () => {
    const html = renderToStaticMarkup(
      <RagCharacterSlot
        name="hoho"
        src="/sprites/hoho.png"
        alt="Hoho"
        position="left"
        size="lg"
      />,
    )

    expect(html).toContain('rag-character-slot')
    expect(html).toContain('position-left')
    expect(html).toContain('size-lg')
    expect(html).toContain('data-character="hoho"')
    expect(html).toContain('src="/sprites/hoho.png"')
    expect(html).toContain('alt="Hoho"')
    expect(html).toContain('draggable="false"')
  })

  it('uses a blank alt by default for decorative character images', () => {
    const html = renderToStaticMarkup(
      <RagCharacterSlot name="ai" src="/sprites/ai.png" position="center" />,
    )

    expect(html).toContain('alt=""')
    expect(html).toContain('size-md')
  })
})
