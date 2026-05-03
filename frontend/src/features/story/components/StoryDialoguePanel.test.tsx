import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import StoryDialoguePanel from './StoryDialoguePanel'

describe('StoryDialoguePanel', () => {
  it('renders the detachable dialogue panel shell', () => {
    const html = renderToStaticMarkup(
      <StoryDialoguePanel>
        <p>대사 내용</p>
      </StoryDialoguePanel>,
    )

    expect(html).toContain('story-scene-dialogue-panel')
    expect(html).toContain('대사 내용')
  })
})
