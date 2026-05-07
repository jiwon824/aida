import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { StoryBlobCard, StoryBlobTitle } from './StoryBlobPanel'

describe('StoryBlobPanel', () => {
  it('renders a shared organic title panel', () => {
    const html = renderToStaticMarkup(
      <StoryBlobTitle className="sample-title">
        <h2>question</h2>
      </StoryBlobTitle>,
    )

    expect(html).toContain('story-blob-panel story-blob-title sample-title')
    expect(html).toContain('<h2>question</h2>')
  })

  it('renders a shared organic card panel', () => {
    const html = renderToStaticMarkup(
      <StoryBlobCard className="sample-card">
        <strong>choice</strong>
      </StoryBlobCard>,
    )

    expect(html).toContain('story-blob-panel story-blob-card sample-card')
    expect(html).toContain('<strong>choice</strong>')
  })

})
