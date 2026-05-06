import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import type { StoryScene } from '../../types'
import RagStoryVisual from './RagStoryVisual'

function renderVisual(scene: StoryScene) {
  return renderToStaticMarkup(<RagStoryVisual scene={scene} />)
}

describe('RagStoryVisual', () => {
  it('does not render the long rounded desk rectangle between characters', () => {
    const html = renderVisual({
      id: 'rag-s191',
      sourceId: 'S191',
      chapter: 'Ch.03',
      kind: 'narration',
      title: 'intro',
      speaker: '',
      body: '',
      nextSceneId: 'rag-s192',
    })

    expect(html).not.toContain('rag-story-desk')
  })

  it('renders the office AI sprite without the rounded rectangle frame', () => {
    const html = renderVisual({
      id: 'rag-s191',
      sourceId: 'S191',
      chapter: 'Ch.03',
      kind: 'narration',
      title: 'intro',
      speaker: '',
      body: '',
      nextSceneId: 'rag-s192',
    })

    expect(html).toContain('rag-story-ai')
    expect(html).toContain('rag-story-ai-image')
    expect(html).toContain('community_center_bot_pixel_obj1.png')
    expect(html).not.toContain('사무소 AI')
  })

  it('renders the hoho holding book sprite at the hoho position without the rounded rectangle frame', () => {
    const html = renderVisual({
      id: 'rag-s191',
      sourceId: 'S191',
      chapter: 'Ch.03',
      kind: 'narration',
      title: 'intro',
      speaker: '',
      body: '',
      nextSceneId: 'rag-s192',
    })

    expect(html).toContain('rag-story-hoho')
    expect(html).toContain('rag-story-hoho-image')
    expect(html).toContain('hoho_holding_book_idle.png')
    expect(html).not.toContain('rag-story-character rag-story-hoho')
    expect(html).not.toContain('rag-story-ledger')
    expect(html).not.toContain('주민등록 책')
  })

  it('renders the cappy delivery sprite instead of the rounded rectangle cappy box', () => {
    const html = renderVisual({
      id: 'rag-s209',
      sourceId: 'S209',
      chapter: 'Ch.03',
      kind: 'narration',
      title: 'delivery',
      speaker: '',
      body: '',
      nextSceneId: 'rag-s210',
    })

    expect(html).toContain('rag-story-cappy')
    expect(html).toContain('rag-story-cappy-image')
    expect(html).toContain('cappy-delivery-left.png')
    expect(html).not.toContain('rag-story-character rag-story-cappy')
  })

  it('keeps desktop-aligned character offsets in the tablet breakpoint', () => {
    const cssPath = resolve(__dirname, '../story-rag.css')
    const css = readFileSync(cssPath, 'utf8')

    expect(css).toContain('@media (max-width: 1024px)')
    expect(css).toContain('.rag-story-ai')
    expect(css).toContain('right: 22%')
    expect(css).toContain('.rag-story-hoho')
    expect(css).toContain('left: 21%')
    expect(css).toContain('.rag-story-cappy')
    expect(css).toContain('right: 34%')
    expect(css).not.toContain('.rag-story-desk')
  })
})
