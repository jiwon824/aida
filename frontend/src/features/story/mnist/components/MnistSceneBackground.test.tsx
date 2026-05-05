import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import MnistSceneBackground from './MnistSceneBackground'

describe('MnistSceneBackground', () => {
  it('renders the post office background with the MNIST AI character assets', () => {
    const html = renderToStaticMarkup(<MnistSceneBackground />)

    expect(html).toContain('story-mnist-background')
    expect(html).toContain('story-mnist-post-office-bot idle')
    expect(html).toContain('story-mnist-post-office-bot wink')
  })
})
