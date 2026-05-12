import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { getInitialEndingStoryScene } from '../endingStory'
import EndingStoryVisual from './EndingStoryVisual'

describe('EndingStoryVisual', () => {
  it('renders the first ending screen as the AIDA village overview', () => {
    const html = renderToStaticMarkup(
      <EndingStoryVisual scene={getInitialEndingStoryScene()} />,
    )

    expect(html).toContain('ending-story-visual is-overview')
    expect(html).toContain('ending-story-background-image')
    expect(html).toContain('bg-aida')
    expect(html).toContain('나미')
    expect(html).toContain('워니')
    expect(html).toContain('호호')
    expect(html).toContain('카피')
    expect(html).toContain('아이')
    expect(html).toContain('플레이어')
  })
})
