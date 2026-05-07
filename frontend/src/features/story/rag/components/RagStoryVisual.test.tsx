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
      kind: 'stage',
      title: 'intro',
      speaker: '',
      body: '',
      nextSceneId: 'rag-s192',
    })

    expect(html).not.toContain('rag-story-desk')
    expect(html).toContain('community_center_bg_bigger.webp')
  })

  it('renders the office AI as a sprite without the rounded rectangle frame', () => {
    const html = renderVisual({
      id: 'rag-s191',
      sourceId: 'S191',
      chapter: 'Ch.03',
      kind: 'stage',
      title: 'intro',
      speaker: '',
      body: '',
      nextSceneId: 'rag-s192',
    })

    expect(html).toContain('rag-story-ai')
    expect(html).toContain('data-character-id="office-ai"')
    expect(html).toContain('data-sprite-key="community_center_bot_idle"')
    expect(html).toContain('community_center_bot_idle_1.webp')
    expect(html).not.toContain('rag-story-ai-image')
    expect(html).not.toContain('community_center_bot_pixel_obj1.webp')
  })

  it('renders the default hoho sprite component for rag scenes', () => {
    const html = renderVisual({
      id: 'rag-s191',
      sourceId: 'S191',
      chapter: 'Ch.03',
      kind: 'stage',
      title: 'intro',
      speaker: '',
      body: '',
      nextSceneId: 'rag-s192',
    })

    expect(html).toContain('rag-story-hoho')
    expect(html).toContain('rag-story-character-sprite')
    expect(html).toContain('data-sprite-key="hoho_idle"')
    expect(html).not.toContain('rag-story-ledger')
  })

  it('renders the cappy delivery idle sprite in delivery scenes', () => {
    const html = renderVisual({
      id: 'rag-s209',
      sourceId: 'S209',
      chapter: 'Ch.03',
      kind: 'stage',
      title: 'delivery',
      speaker: '',
      body: '',
      nextSceneId: 'rag-s210',
    })

    expect(html).toContain('rag-story-cappy')
    expect(html).toContain('data-character-id="office-ai"')
    expect(html).toContain('data-character-id="cappy"')
    expect(html).toContain('data-sprite-key="cappy_delivery_idle"')
    expect(html).toContain('cappy_delivery_idle_1.webp')
  })

  it('does not render the cappy sprite outside delivery, handoff, and ending phases', () => {
    const html = renderVisual({
      id: 'rag-s191',
      sourceId: 'S191',
      chapter: 'Ch.03',
      kind: 'stage',
      title: 'intro',
      speaker: '',
      body: '',
      nextSceneId: 'rag-s192',
    })

    expect(html).not.toContain('data-character-id="cappy"')
    expect(html).not.toContain('data-sprite-key="cappy_delivery_idle"')
  })

  it('keeps the existing rag object layout rules alongside sprite styles', () => {
    const cssPath = resolve(__dirname, '../story-rag.css')
    const css = readFileSync(cssPath, 'utf8')

    expect(css).toContain('@media (max-width: 1024px)')
    expect(css).toContain('.rag-story-ai')
    expect(css).toContain('--rag-character-left: 63% !important;')
    expect(css).toContain('.rag-story-cappy')
    expect(css).toContain('transform:')
    expect(css).not.toContain('.rag-story-desk')
    expect(css).not.toContain('.rag-story-ai-image')
  })

  it('keeps sprite layout and animation rules in rag story css', () => {
    const cssPath = resolve(__dirname, '../story-rag.css')
    const css = readFileSync(cssPath, 'utf8')

    expect(css).toContain('.rag-story-character-sprite')
    expect(css).toContain('left: var(--rag-character-left)')
    expect(css).toContain('bottom: var(--rag-character-bottom)')
    expect(css).toContain('.rag-story-character-sprite-viewport')
    expect(css).toContain('overflow: hidden')
    expect(css).toContain('.rag-story-character-sprite-frame')
    expect(css).toContain('object-fit: contain')
    expect(css).not.toContain('transform: translateY(0)')
    expect(css).toContain('translateX(')
  })

  it('does not hardcode office-ai width in rag story css so component width changes apply', () => {
    const cssPath = resolve(__dirname, '../story-rag.css')
    const css = readFileSync(cssPath, 'utf8')

    expect(css).not.toContain('--rag-character-width: 10.2% !important;')
    expect(css).not.toContain('--rag-character-width: 11.8% !important;')
    expect(css).not.toContain('--rag-character-width: 13% !important;')
  })
})
