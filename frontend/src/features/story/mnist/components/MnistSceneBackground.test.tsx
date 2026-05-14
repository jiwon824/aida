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
    expect(html).toContain('mnist-story-augment-mega-stage')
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

  it('animates the post office AI with sprite frames and body motion', () => {
    const css = readFileSync(resolve(__dirname, '../story-mnist.css'), 'utf8')

    expect(css).toContain('story-mnist-postoffice-idle-frame-a')
    expect(css).toContain('story-mnist-postoffice-fail-frame-a')
    expect(css).toContain('story-mnist-postoffice-idle-breathe')
    expect(css).toContain('story-mnist-postoffice-scan-frame-a')
    expect(css).toMatch(
      /story-mnist-postoffice-scan-frame-a\s+1800ms\s+steps\(1\)/,
    )
    expect(css).toContain('story-mnist-postoffice-scan-bob')
    expect(css).toContain('story-mnist-postoffice-scan-glow')
  })

  it('adds a scanning sweep to the handwriting card while the post office AI reads it', () => {
    const css = readFileSync(resolve(__dirname, '../story-mnist.css'), 'utf8')

    expect(css).toContain('.mnist-story-pad.is-scanning::after')
    expect(css).toMatch(/height:\s*6px;/)
    expect(css).toMatch(/background:\s*rgb\(72 190 255 \/ 88%\);/)
    expect(css).toMatch(/story-mnist-card-scan-sweep\s+3000ms/)
    expect(css).toContain('story-mnist-card-scan-sweep')
  })

  it('prevents selecting or copying the guide digit on the handwriting card', () => {
    const css = readFileSync(resolve(__dirname, '../story-mnist.css'), 'utf8')

    expect(css).toMatch(
      /\.story-mnist-discovery-story-ui \.mnist-story-pad\s*{[^}]*user-select:\s*none;/s,
    )
    expect(css).toMatch(
      /\.story-mnist-discovery-story-ui \.mnist-story-pad-placeholder\s*{[^}]*user-select:\s*none;/s,
    )
  })

  it('keeps the analysis overlay visible until the card scan can finish', () => {
    const source = readFileSync(
      resolve(__dirname, './MnistDiscoveryHandwritingScene.tsx'),
      'utf8',
    )

    expect(source).toContain('MIN_ANALYSIS_DURATION_MS = 3400')
  })

  it('shows the post office AI speech bubble without an extra entrance delay', () => {
    const css = readFileSync(resolve(__dirname, '../story-mnist.css'), 'utf8')

    expect(css).toMatch(
      /\.mnist-story-postoffice-bubble\s*{[^}]*animation:\s*story-mnist-coachmark-pop 560ms cubic-bezier/s,
    )
    expect(css).toMatch(
      /\.mnist-story-postoffice-sprite\.is-idle\s*{[^}]*story-mnist-guide-child-enter 560ms cubic-bezier/s,
    )
    expect(css).toMatch(
      /\.mnist-story-postoffice-sprite\.is-idle \.mnist-story-postoffice-sprite-frame\s*{[^}]*opacity:\s*1;/s,
    )
    expect(css).toMatch(
      /\.mnist-story-postoffice-sprite\.is-success \.mnist-story-postoffice-sprite-frame\s*{[^}]*mnist-baseline-success-frame-a/s,
    )
  })

  it('keeps the analyzing speech bubble synchronized with the scanning robot entrance', () => {
    const css = readFileSync(resolve(__dirname, '../story-mnist.css'), 'utf8')

    expect(css).toMatch(
      /\.mnist-story-postoffice-bubble\.is-scanning\s*{[^}]*animation:\s*story-mnist-coachmark-pop 360ms 360ms cubic-bezier/s,
    )
  })

  it('anchors the post office AI speech bubble to the robot instead of the scene top', () => {
    const css = readFileSync(resolve(__dirname, '../story-mnist.css'), 'utf8')

    expect(css).toMatch(
      /\.mnist-story-postoffice-bubble\s*{[^}]*bottom:\s*calc\(clamp\(112px, 13vw, 150px\) \+ 12px\);/s,
    )
    expect(css).toMatch(
      /\.mnist-story-postoffice-bubble\s*{[^}]*left:\s*clamp\(20px, 3vw, 40px\);/s,
    )
  })
})
