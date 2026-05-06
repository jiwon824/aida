import { renderToStaticMarkup } from 'react-dom/server'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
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

  it('can render the discovery handwriting preview over the MNIST background', () => {
    const html = renderToStaticMarkup(<MnistSceneBackground previewDiscovery="write-test" />)

    expect(html).toContain('story-mnist-preview-layer')
    expect(html).toContain('story-mnist-discovery-scene')
    expect(html).toContain('mnist-story-pad')
  })

  it('keeps the discovery preview layer underneath the story dialogue content', () => {
    const css = readFileSync(resolve(__dirname, '../story-mnist.css'), 'utf8')

    expect(css).toMatch(/\.story-mnist-preview-layer\s*{[^}]*z-index:\s*0;/s)
  })

  it('renders submitted handwriting across the same stamp card surface as the canvas', () => {
    const css = readFileSync(resolve(__dirname, '../story-mnist.css'), 'utf8')

    expect(css).toMatch(
      /\.mnist-story-submitted-drawing\s*{[^}]*object-fit:\s*fill;/s,
    )
  })
})
