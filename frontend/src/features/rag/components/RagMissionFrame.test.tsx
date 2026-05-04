import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import RagMissionFrame from './RagMissionFrame'

describe('RagMissionFrame', () => {
  it('renders title, progress, scene, main content, and dialogue slots', () => {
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
    expect(html).toContain('aria-label="RAG mission"')
    expect(html).toContain('rag-mission-title')
    expect(html).toContain('RAG mission')
    expect(html).toContain('rag-mission-progress')
    expect(html).toContain('1 / 6')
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
    expect(html).not.toContain('rag-mission-header')
    expect(html).toContain('content')
  })
})
