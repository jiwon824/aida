import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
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

  it('can be configured for the MNIST learning page without the development skip', () => {
    const html = renderToStaticMarkup(
      <MnistDiscoveryHandwritingScene
        phase="write-test"
        targetDigit={7}
        coachmarkText="write a seven"
        actionLabels={{
          predict: 'show to ai',
          next: 'next step',
          clear: 'clear it',
        }}
        showDevSkip={false}
        forceTargetMisread={false}
        onComplete={() => {}}
      />,
    )

    expect(html).toContain('write-test')
    expect(html).toContain('write a seven')
    expect(html).toContain('7')
    expect(html).toContain('show to ai')
    expect(html).toContain('clear it')
    expect(html).not.toContain('story-mnist-discovery-dev-skip')
  })

  it('can show learning page actions before drawing while keeping them disabled', () => {
    const html = renderToStaticMarkup(
      <MnistDiscoveryHandwritingScene
        phase="write-test"
        alwaysShowActions
        showPadExample={false}
        onComplete={() => {}}
      />,
    )

    expect(html).toContain('mnist-story-actions is-visible')
    expect(html).toContain('aria-hidden="false"')
    expect(html).toContain('disabled=""')
  })

  it('shows a temporary development skip button only for the early handwriting test', () => {
    const writeTestHtml = renderToStaticMarkup(
      <MnistDiscoveryHandwritingScene phase="write-test" onComplete={() => {}} />,
    )
    const padIntroHtml = renderToStaticMarkup(
      <MnistDiscoveryHandwritingScene phase="pad-intro" onComplete={() => {}} />,
    )

    expect(writeTestHtml).toContain('story-mnist-discovery-dev-skip')
    expect(padIntroHtml).not.toContain('story-mnist-discovery-dev-skip')
  })

  it('shows the post office AI result overlay with the predicted digit', () => {
    const html = renderToStaticMarkup(
      <MnistDiscoveryHandwritingScene
        phase="write-test"
        predictedDigit={5}
        onComplete={() => {}}
      />,
    )

    expect(html).toContain('mnist-story-canvas is-locked')
    expect(html).toContain('aria-disabled="true"')
    expect(html).toContain('mnist-story-postoffice-ai')
    expect(html).toContain('mnist-story-postoffice-sprite is-idle')
    expect(html).toContain('postoffice_bot_pixel_idle_1.webp')
    expect(html).not.toContain('postoffice_bot_pixel_idle_2.webp')
    expect(html).not.toContain('postoffice_bot_pixel_idle_3.webp')
    expect(html).not.toContain('postoffice_bot_pixel_idle_4.webp')
    expect(html).not.toContain('story-mnist-discovery-guide')
    expect(html).not.toContain('mnist-story-ai-result')
    expect(html).toContain('이건 5입니다')
    expect(html).toContain('mnist-story-action')
    expect(html).toContain('다음')
    expect(html).not.toContain('mnist-story-next-corner')
  })

  it('keeps the submitted handwriting image visible in the following result scene', () => {
    const html = renderToStaticMarkup(
      <MnistDiscoveryHandwritingScene
        phase="result"
        predictedDigit={5}
        drawingDataUrl="data:image/png;base64,submitted"
        onComplete={() => {}}
      />,
    )

    expect(html).toContain('mnist-story-submitted-drawing')
    expect(html).toContain('data:image/png;base64,submitted')
    expect(html).not.toContain('mnist-story-canvas')
  })

  it('can hide the overlay next action when the story dialogue has its own next button', () => {
    const html = renderToStaticMarkup(
      <MnistDiscoveryHandwritingScene
        phase="result"
        predictedDigit={5}
        drawingDataUrl="data:image/png;base64,submitted"
        showAction={false}
        onComplete={() => {}}
      />,
    )

    expect(html).toContain('mnist-story-postoffice-ai')
    expect(html).not.toContain('mnist-story-actions')
    expect(html).not.toContain('mnist-story-action')
  })

  it('shows the analyzing state through the post office AI bubble instead of action buttons', () => {
    const source = readFileSync(
      resolve(__dirname, './MnistDiscoveryHandwritingScene.tsx'),
      'utf8',
    )

    expect(source).toContain("isAnalyzing ? '살펴보는 중입니다.' :")
    expect(source).toContain("`mnist-speech-bubble mnist-speech-bubble-left mnist-story-postoffice-bubble${isAnalyzing ? ' is-scanning' : ''}`")
    expect(source).toContain('const shouldRenderActions = !isAnalyzing &&')
    expect(source).not.toContain("'살펴보는 중...'")
  })
})
