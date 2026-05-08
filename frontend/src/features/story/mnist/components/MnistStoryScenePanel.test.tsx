import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import MnistStoryScenePanel from './MnistStoryScenePanel'

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: null,
  }),
}))

describe('MnistStoryScenePanel', () => {
  it('renders the MNIST interaction inside a story-frame layer with an AI character coaching panel', () => {
    const html = renderToStaticMarkup(<MnistStoryScenePanel onComplete={() => {}} />)

    expect(html).toContain('story-mnist-interaction-layer')
    expect(html).toContain('mnist-story-experience')
    expect(html).toContain('story-scene-dialogue-panel')
    expect(html).toContain('story-dialogue-speaker')
    expect(html).toContain('아이')
    expect(html).not.toContain('mnist-story-page')
  })

  it('shows coaching message as the AI guide character dialogue in the lower area', () => {
    const html = renderToStaticMarkup(<MnistStoryScenePanel onComplete={() => {}} />)

    expect(html).toContain('story-character-dialogue')
    expect(html).toContain('회색 숫자를 따라 써봐!')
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
