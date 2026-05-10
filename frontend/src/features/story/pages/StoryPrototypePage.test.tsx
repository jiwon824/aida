import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('StoryPrototypePage MNIST preview routing', () => {
  it('passes mnistStep preview state into the foreground MNIST panel', () => {
    const source = readFileSync(__dirname + '/StoryPrototypePage.tsx', 'utf8')

    expect(source).toContain('getMnistPreviewStep')
    expect(source).toContain('searchParams.get("mnistStep")')
    expect(source).toContain('const mnistPreviewStep')
    expect(source).toContain('previewStep={mnistPreviewStep ?? undefined}')
  })
})
