import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

const storyMnistCss = readFileSync('src/features/story/mnist/story-mnist.css', 'utf8')

function cssBlock(selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = storyMnistCss.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{(?<body>[^}]*)\\}`))

  return match?.groups?.body ?? ''
}

describe('story MNIST visual contract', () => {
  it('keeps the interaction layer above the reserved dialogue area', () => {
    const interactionLayerBlock = cssBlock('.story-mnist-interaction-layer')

    expect(interactionLayerBlock).toContain('top: clamp(40px, 6vmin, 72px)')
    expect(interactionLayerBlock).toContain('left: clamp(28px, 5vw, 72px)')
    expect(interactionLayerBlock).toContain('right: clamp(28px, 5vw, 72px)')
    expect(interactionLayerBlock).toContain('bottom: calc(clamp(144px, 20dvh, 176px) + clamp(16px, 3vmin, 28px))')
  })
})
