import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { getEndingStoryScene, getInitialEndingStoryScene } from '../endingStory'
import EndingStoryVisual from './EndingStoryVisual'

describe('EndingStoryVisual', () => {
  it('renders the first ending screen as the AIDA village overview', () => {
    const html = renderToStaticMarkup(
      <EndingStoryVisual scene={getInitialEndingStoryScene()} />,
    )

    expect(html).toContain('ending-story-visual is-overview')
    expect(html).toContain('ending-story-background-image')
    expect(html).toContain('ending-story-character-nami')
    expect(html).toContain('ending-story-character-wonni')
    expect(html).toContain('ending-story-character-hoho')
    expect(html).toContain('ending-story-character-cappy')
    expect(html).toContain('ending-story-character-player')
    expect(html).toContain('ending-story-character-ai')
    expect(html).toContain('bg-aida')
    expect(html).toContain('나미')
    expect(html).toContain('워니')
    expect(html).toContain('호호')
    expect(html).toContain('카피')
    expect(html).toContain('아이')
    expect(html).toContain('플레이어')
  })
  it('marks mission memory scenes for a soft recall glow only when transition animation is enabled', () => {
    const html = renderToStaticMarkup(
      <EndingStoryVisual scene={getEndingStoryScene('ending-s263')} transitionEffect="recap" />,
    )

    expect(html).toContain('is-transition-animated')
    expect(html).toContain('is-story-recall')
    expect(html).toContain('is-nami-lesson')
  })

  it('does not mark scenes for animation by default', () => {
    const html = renderToStaticMarkup(
      <EndingStoryVisual scene={getEndingStoryScene('ending-s273')} />,
    )

    expect(html).toContain('is-ai-fallible')
    expect(html).not.toContain('is-transition-animated')
    expect(html).not.toContain('is-story-focus')
    expect(html).not.toContain('is-final-fade')
  })

  it('marks the ending logo scene for the long final fade only when transition animation is enabled', () => {
    const html = renderToStaticMarkup(
      <EndingStoryVisual scene={getEndingStoryScene('ending-s277')} transitionEffect="recap" />,
    )

    expect(html).toContain('is-final-fade')
    expect(html).toContain('ending-story-ending-overlay')
  })

  it('marks the Nami close-up transition separately', () => {
    const html = renderToStaticMarkup(
      <EndingStoryVisual
        scene={getEndingStoryScene('ending-s261')}
        transitionEffect="nami-zoom"
        onAdvance={() => {}}
      />,
    )

    expect(html).toContain('is-transition-animated')
    expect(html).toContain('is-nami-zoom-transition')
    expect(html).toContain('ending-story-dialogue-card can-advance')
    expect(html).toContain('ending-story-dialogue-next')
  })
})
