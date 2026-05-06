import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import MnistDiscoveryHandwritingScene from './MnistDiscoveryHandwritingScene'

describe('MnistDiscoveryHandwritingScene', () => {
  it('shows the guide digit and coach mark for the S134 pad entrance', () => {
    const html = renderToStaticMarkup(
      <MnistDiscoveryHandwritingScene phase="pad-intro" onComplete={() => {}} />,
    )

    expect(html).toContain('mnist-story-experience')
    expect(html).toContain('pad-intro')
    expect(html).toContain('mnist-story-pad')
    expect(html).toContain('mnist-story-digit-font-ongleip')
    expect(html).toContain('story-mnist-discovery-coachmark')
    expect(html).toContain('story-mnist-discovery-guide')
    expect(html).toContain('mnist-story-action')
    expect(html).not.toContain('mnist-story-target')
  })

  it('keeps the S135 action slot hidden until the player starts writing', () => {
    const html = renderToStaticMarkup(
      <MnistDiscoveryHandwritingScene phase="write-test" onComplete={() => {}} />,
    )

    expect(html).toContain('mnist-story-experience')
    expect(html).toContain('write-test')
    expect(html).toContain('mnist-story-pad')
    expect(html).not.toContain('story-mnist-discovery-simple-pad')
    expect(html).not.toContain('mnist-story-target')
    expect(html).toContain('mnist-story-canvas')
    expect(html).toContain('mnist-story-digit-font-ongleip')
    expect(html).toContain('story-mnist-discovery-guide')
    expect(html).toContain('story-mnist-discovery-coachmark')
    expect(html).toContain('mnist-story-actions')
    expect(html).not.toContain('mnist-story-actions is-visible')
    expect(html).toContain('aria-hidden="true"')
    expect(html).toContain('disabled=""')
    expect(html).toContain('mnist-story-action')
    expect(html).toContain('mnist-story-clear')
    expect(html).not.toContain('mnist-handwriting-pad')
  })
})
