import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'

import MnistPage from './MnistPage'

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: null,
  }),
}))

describe('MnistPage', () => {
  it('renders the story MNIST experience when opened from story', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/mnist?fromStory=1']}>
        <MnistPage />
      </MemoryRouter>,
    )

    expect(html).toContain('mnist-story-experience')
    expect(html).toContain('우체국 숫자 카드 체험')
    expect(html).not.toContain('mnist-mode-panel')
  })
})
