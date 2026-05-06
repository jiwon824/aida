import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import MnistSceneBackground from './MnistSceneBackground'

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ user: null }),
}))

describe('MnistSceneBackground', () => {
  it('renders the post office background without persistent robot character assets', () => {
    const html = renderToStaticMarkup(<MnistSceneBackground />)

    expect(html).toContain('story-mnist-background')
    expect(html).not.toContain('story-mnist-post-office-bot')
  })

  it('can render the augmentation preview over the MNIST background', () => {
    const html = renderToStaticMarkup(<MnistSceneBackground previewStep="augmenting" />)

    expect(html).toContain('story-mnist-preview-layer')
    expect(html).toContain('mnist-story-experience augmenting')
    expect(html).toContain('mnist-story-augment-stage')
  })
})
