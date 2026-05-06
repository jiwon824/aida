import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import MnistStoryVisual from './MnistStoryVisual'

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ user: null }),
}))

describe('MnistStoryVisual', () => {
  it('renders ambient MNIST story characters by default', () => {
    const html = renderToStaticMarkup(<MnistStoryVisual />)

    expect(html).toContain('mnist-character-ai')
    expect(html).toContain('mnist-character-wonni')
    expect(html).toContain('mnist-character-guide')
    expect(html).toContain('mnist-character-player')
  })

  it('can hide ambient characters for focused discovery tutorial scenes', () => {
    const html = renderToStaticMarkup(<MnistStoryVisual hideAmbientCharacters />)

    expect(html).not.toContain('mnist-character-ai')
    expect(html).not.toContain('mnist-character-wonni')
    expect(html).not.toContain('mnist-character-guide')
    expect(html).not.toContain('mnist-character-player')
  })

  it('can render the discovery handwriting layer in the story visual background', () => {
    const html = renderToStaticMarkup(
      <MnistStoryVisual discoveryPhase="pad-intro" hideAmbientCharacters />,
    )

    expect(html).toContain('story-mnist-preview-layer')
    expect(html).toContain('story-mnist-discovery-scene')
    expect(html).toContain('pad-intro')
    expect(html).toContain('mnist-story-pad')
    expect(html).not.toContain('mnist-character-ai')
  })

  it('keeps the write-test scene writable even when a previous result is stored', () => {
    const html = renderToStaticMarkup(
      <MnistStoryVisual
        discoveryPhase="write-test"
        discoveryResultDigit={5}
        discoveryDrawingDataUrl="data:image/png;base64,submitted"
        hideAmbientCharacters
      />,
    )

    expect(html).toContain('mnist-story-canvas')
    expect(html).toContain('story-mnist-discovery-guide')
    expect(html).not.toContain('mnist-story-postoffice-ai')
    expect(html).not.toContain('mnist-story-submitted-drawing')
  })
})
