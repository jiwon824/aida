import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import RagMissionFrame, { calculateRagStageScale } from './RagMissionFrame'

describe('RagMissionFrame', () => {
  it('keeps the ratio stage in a 1280x800 fixed frame', () => {
    const css = readFileSync(resolve(__dirname, '../pages/rag.css'), 'utf8')

    expect(css).toContain('.rag-ratio-stage')
    expect(css).toContain('.rag-background-layer')
    expect(css).toContain('.rag-main-frame-layer')
    expect(css).toContain('.rag-dialogue-layer')
    expect(css).toContain('.rag-dialogue-layer .story-scene-dialogue-panel')
    expect(css).toContain('pointer-events: auto')
    expect(css).toContain('width: 1280px;')
    expect(css).toContain('height: 800px;')
    expect(css).not.toContain('width: min(100vw, 1280px);')
    expect(css).not.toContain('height: min(100dvh, 800px);')
  })

  it('uses contain scale so the entire 1280x800 stage remains visible', () => {
    expect(calculateRagStageScale(2048, 1036)).toBeCloseTo(1.295, 3)
  })

  it('renders scene, main content, and dialogue slots without title or progress chrome', () => {
    const html = renderToStaticMarkup(
      <RagMissionFrame
        title="RAG mission"
        progressLabel="1 / 6"
        scene={<div className="scene-slot">scene</div>}
        dialogue={<div className="dialogue-slot">dialogue</div>}
      >
        <div className="main-slot">main</div>
      </RagMissionFrame>,
    )

    expect(html).toContain('rag-mission-frame')
    expect(html).toContain('story-page')
    expect(html).toContain('story-mini-game-shell')
    expect(html).toContain('rag-stage-viewport')
    expect(html).toContain('rag-background-layer')
    expect(html).toContain('rag-main-frame-layer')
    expect(html).toContain('class="story-scene-frame dialogue rag-mission-frame rag-stage-fixed rag-ratio-stage"')
    expect(html).toContain('transform:translate(-50%, -50%) scale(1)')
    expect(html).toContain('story-scene-frame')
    expect(html).toContain('rag-mission-background')
    expect(html).toContain('rag-mission-background-image')
    expect(html).toContain('community_center_bg_bigger.webp')
    expect(html).toContain('story-scene-content rag-dialogue-layer')
    expect(html).toContain('aria-label="RAG mission"')
    expect(html).not.toContain('rag-mission-header')
    expect(html).not.toContain('rag-mission-title')
    expect(html).not.toContain('RAG mission</h1>')
    expect(html).not.toContain('rag-mission-progress')
    expect(html).not.toContain('1 / 6')
    expect(html).toContain('scene-slot')
    expect(html).toContain('main-slot')
    expect(html).toContain('dialogue-slot')
  })

  it('omits header chrome when title and progress are not provided', () => {
    const html = renderToStaticMarkup(
      <RagMissionFrame>
        <p>content</p>
      </RagMissionFrame>,
    )

    expect(html).toContain('rag-mission-frame')
    expect(html).toContain('story-page')
    expect(html).not.toContain('rag-mission-header')
    expect(html).toContain('content')
  })
})
