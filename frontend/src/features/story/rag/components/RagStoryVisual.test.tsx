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
  })

  it('renders the office AI sprite without the rounded rectangle frame', () => {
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
    expect(html).toContain('rag-story-ai-image')
    expect(html).toContain('community_center_bot_pixel_obj1.png')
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
    expect(html).toContain('data-sprite-key="hoho-holding-book-idle"')
    expect(html).not.toContain('rag-story-ledger')
  })

  it('renders the cappy delivery sprite instead of the rounded rectangle cappy box', () => {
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
    expect(html).toContain('rag-story-cappy-image')
    expect(html).toContain('cappy-delivery-left.png')
    expect(html).not.toContain('rag-story-character rag-story-cappy')
  })

  it('keeps the existing rag object layout rules alongside sprite styles', () => {
    const cssPath = resolve(__dirname, '../story-rag.css')
    const css = readFileSync(cssPath, 'utf8')

    expect(css).toContain('@media (max-width: 1024px)')
    expect(css).toContain('.rag-story-ai')
    expect(css).toContain('right: 22%')
    expect(css).toContain('.rag-story-cappy')
    expect(css).toContain('right: 34%')
    expect(css).not.toContain('.rag-story-desk')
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
    expect(css).not.toContain('translateX(')
  })
})
