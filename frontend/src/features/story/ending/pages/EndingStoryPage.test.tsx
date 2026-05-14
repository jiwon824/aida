import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import { BgmProvider } from '@/features/audio/BgmProvider'
import EndingStoryPage from './EndingStoryPage'

describe('EndingStoryPage', () => {
  it('uses the shared full-frame stage advance control for stage scenes', () => {
    const html = renderToStaticMarkup(
      <BgmProvider>
        <MemoryRouter>
          <EndingStoryPage />
        </MemoryRouter>
      </BgmProvider>,
    )

    expect(html).not.toContain('story-back-action')
    expect(html).toContain('ending-story-next-action')
    expect(html).toContain('story-scene-advance')
    expect(html).toContain('story-scene-advance-label')
    expect(html).not.toContain('story-actions')
  })
})
