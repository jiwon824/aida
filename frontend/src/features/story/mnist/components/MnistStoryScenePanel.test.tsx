import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import MnistStoryScenePanel from './MnistStoryScenePanel'

describe('MnistStoryScenePanel', () => {
  it('renders the MNIST interaction inside a story-frame layer without dialogue chrome', () => {
    const html = renderToStaticMarkup(<MnistStoryScenePanel onComplete={() => {}} />)

    expect(html).toContain('story-mnist-interaction-layer')
    expect(html).toContain('mnist-story-experience')
    expect(html).not.toContain('story-scene-dialogue-panel')
    expect(html).not.toContain('mnist-story-page')
  })
})
