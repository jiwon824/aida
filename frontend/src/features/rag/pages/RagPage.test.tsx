import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import RagPage from './RagPage'

describe('RagPage', () => {
  it('renders the initial RAG mission intro screen on the /rag route', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/rag?fromStory=1']}>
        <RagPage />
      </MemoryRouter>
    )

    expect(html).toContain('rag-mission-frame')
    expect(html).toContain('story-page')
    expect(html).toContain('story-scene-frame')
    expect(html).toContain('rag-mission-background-image')
    expect(html).toContain('rag-mission-card-panel')
    expect(html).not.toContain('rag-page-story-bridge')
    expect(html).not.toContain('/rag/train')
    expect(html).not.toContain('data-character="user"')
  })
})
