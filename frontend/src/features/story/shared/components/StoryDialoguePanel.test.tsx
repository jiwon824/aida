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

  it('calls the advance handler when the dialogue panel is clicked', () => {
    let advanced = false
    const element = StoryDialoguePanel({
      children: <p>대사 내용</p>,
      canAdvance: true,
      onAdvance: () => {
        advanced = true
      },
    })

    element.props.onClick()

    expect(advanced).toBe(true)
  })

  it('does not call the advance handler when advancing is disabled', () => {
    let advanced = false
    const element = StoryDialoguePanel({
      children: <p>대사 내용</p>,
      canAdvance: false,
      onAdvance: () => {
        advanced = true
      },
    })

    element.props.onClick()

    expect(advanced).toBe(false)
  })
})
