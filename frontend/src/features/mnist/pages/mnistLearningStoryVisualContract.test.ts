import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

const pageSource = readFileSync('src/features/mnist/pages/MnistPage.tsx', 'utf8')
const css = readFileSync('src/features/mnist/pages/mnist.css', 'utf8').replace(/\r\n/g, '\n')

function cssBlock(selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = css.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{(?<body>[^}]*)\\}`))

  return match?.groups?.body ?? ''
}

function cssBlocks(selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const matches = css.matchAll(new RegExp(`(?:^|\\n)${escaped}\\s*\\{(?<body>[^}]*)\\}`, 'g'))

  return Array.from(matches, (match) => match.groups?.body ?? '').join('\n')
}

describe('MNIST learning story visual contract', () => {
  it('maps the normal MNIST learning stages to story surface classes', () => {
    expect(pageSource).toContain("mnist-layout-story-${currentStage}")
    expect(pageSource).toContain('mnist-story-collect-board')
    expect(pageSource).toContain('mnist-story-train-screen')
    expect(pageSource).toContain('mnist-story-result-screen')
  })

  it('uses the story post office background as a full-viewport learning stage', () => {
    const layoutBlock = cssBlock('.mnist-layout-story')
    const backgroundBlock = cssBlock('.mnist-learning-story-background')
    const overlayBlock = cssBlock('.mnist-layout-story::before')

    expect(layoutBlock).toContain('min-height: 100dvh')
    expect(layoutBlock).toContain('padding: clamp(24px, 4vmin, 46px)')
    expect(backgroundBlock).toContain('background-size: cover')
    expect(overlayBlock).toContain('background: rgb(0 0 0 / 72%)')
  })

  it('adopts story MNIST card, pad, and action treatment for collection and training', () => {
    const collectBlock = cssBlock('.mnist-layout-story .mnist-story-collect-board')
    const panelBlock = cssBlocks('.mnist-layout-story .mnist-panel')
    const canvasShellBlock = cssBlock('.mnist-layout-story .mnist-canvas-shell')

    expect(collectBlock).toContain('grid-template-columns: minmax(300px, 0.82fr) minmax(360px, 1fr)')
    expect(panelBlock).toContain('border: 3px solid #5b3b1e')
    expect(panelBlock).toContain('background: #fff8dc')
    expect(canvasShellBlock).toContain('#fff8e8')
    expect(canvasShellBlock).toContain('box-shadow:')
    expect(css).toContain('.mnist-layout-story .mnist-action-button,\n.mnist-layout-story .mnist-next-button')
    expect(css).toContain('box-shadow: 0 5px 0 #8b5a24')
    expect(css).toContain('.mnist-layout-story .mnist-story-train-screen .mnist-train-panel')
    expect(css).toContain('animation: mnist-story-element-enter')
  })
})
