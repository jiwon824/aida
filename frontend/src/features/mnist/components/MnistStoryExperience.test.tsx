import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import MnistStoryExperience from './MnistStoryExperience'

describe('MnistStoryExperience', () => {
  it('keeps the initial drawing step focused on the writing area and action buttons', () => {
    const html = renderToStaticMarkup(<MnistStoryExperience />)

    expect(html).toContain('mnist-story-target')
    expect(html).toContain('mnist-story-pad')
    expect(html).toContain('mnist-story-action')
    expect(html).not.toContain('mnist-story-mission')
    expect(html).not.toContain('여기에 크게 써요')
  })
})
