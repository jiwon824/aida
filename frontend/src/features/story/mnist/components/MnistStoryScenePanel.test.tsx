import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import MnistStoryScenePanel from './MnistStoryScenePanel'

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: null,
  }),
}))

describe('MnistStoryScenePanel', () => {
  it('renders the MNIST interaction inside a story-frame layer without dialogue chrome', () => {
    const html = renderToStaticMarkup(<MnistStoryScenePanel onComplete={() => {}} />)

    expect(html).toContain('story-mnist-interaction-layer')
    expect(html).toContain('mnist-story-experience')
    expect(html).not.toContain('story-scene-dialogue-panel')
    expect(html).not.toContain('mnist-story-page')
  })

  it('connects collection and training handlers for the story-frame experience', () => {
    const html = renderToStaticMarkup(<MnistStoryScenePanel onComplete={() => {}} />)

    expect(html).toContain('mnist-story-experience')
    expect(html).toContain('data-story-learning-connected="true"')
  })

  it('can render the augmentation screen directly for development preview', () => {
    const html = renderToStaticMarkup(
      <MnistStoryScenePanel onComplete={() => {}} previewStep="augmenting" />,
    )

    expect(html).toContain('mnist-story-experience augmenting')
    expect(html).toContain('mnist-story-augment-stage')
    expect(html).toContain('mnist-story-augment-card')
  })
})
