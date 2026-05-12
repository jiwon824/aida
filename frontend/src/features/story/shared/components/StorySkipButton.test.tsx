import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import StorySkipButton from './StorySkipButton'

vi.mock('react-router-dom', () => ({
  useNavigate: () => vi.fn(),
}))

describe('StorySkipButton', () => {
  it('renders the shared story skip action with the target label', () => {
    const html = renderToStaticMarkup(
      <StorySkipButton
        getDestination={() => "/story/mnist"}
        label="우체국으로 건너뛰기"
      />,
    )

    expect(html).toContain('story-skip-action')
    expect(html).toContain('우체국으로 건너뛰기')
  })
})
