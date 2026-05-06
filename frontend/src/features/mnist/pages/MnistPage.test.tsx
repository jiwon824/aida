import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'

import MnistPage from './MnistPage'

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: null,
  }),
}))

const EXPERIENCE_LABEL = '\uC6B0\uCCB4\uAD6D \uC22B\uC790 \uCE74\uB4DC \uCCB4\uD5D8'

describe('MnistPage', () => {
  it('renders the story MNIST experience when opened from story', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/mnist?fromStory=1']}>
        <MnistPage />
      </MemoryRouter>,
    )

    expect(html).toContain('mnist-story-experience')
    expect(html).toContain(EXPERIENCE_LABEL)
    expect(html).not.toContain('mnist-mode-panel')
  })

  it('keeps story dialogue out of the MNIST interaction surface', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/mnist?fromStory=1']}>
        <MnistPage />
      </MemoryRouter>,
    )

    expect(html).toContain('mnist-story-pad')
    expect(html).toContain('mnist-story-action')
    expect(html).not.toContain('mnist-story-mission')
    expect(html).not.toContain('mnist-story-bubble')
    expect(html).not.toContain('mnist-story-speaker')
  })
})
