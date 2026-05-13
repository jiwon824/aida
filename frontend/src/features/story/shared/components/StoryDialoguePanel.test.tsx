import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import StoryDialoguePanel from './StoryDialoguePanel'

describe('StoryDialoguePanel', () => {
  it('allows a scoped panel class for non-dialogue content', () => {
    const html = renderToStaticMarkup(
      <StoryDialoguePanel className="registration">
        <p>registration</p>
      </StoryDialoguePanel>,
    )

    expect(html).toContain('story-scene-dialogue-panel registration')
  })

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

  it('renders a fixed advance action when an advance label is provided', () => {
    const html = renderToStaticMarkup(
      <StoryDialoguePanel canAdvance onAdvance={() => undefined} advanceLabel="다음">
        <p>대사 내용</p>
      </StoryDialoguePanel>,
    )

    expect(html).toContain('story-actions')
    expect(html).toContain('story-text-action')
    expect(html).toContain('다음')
  })

  it('keeps the fixed advance action from bubbling to the panel click handler', () => {
    let advanced = 0
    const element = StoryDialoguePanel({
      children: <p>대사 내용</p>,
      canAdvance: true,
      advanceLabel: '다음',
      onAdvance: () => {
        advanced += 1
      },
    })

    const advanceAction = element.props.children[1]
    const advanceButton = advanceAction.props.children
    advanceButton.props.onClick({ stopPropagation: () => undefined })

    expect(advanced).toBe(1)
  })

  it('does not advance twice when a child button is clicked inside an advanceable panel', () => {
    let advanced = 0
    let childClicks = 0
    const element = StoryDialoguePanel({
      canAdvance: true,
      onAdvance: () => {
        advanced += 1
      },
      children: (
        <button
          type="button"
          onClick={() => {
            childClicks += 1
          }}
        >
          다음
        </button>
      ),
    })

    const childButton = element.props.children[0]
    childButton.props.onClick()
    element.props.onClick({
      target: {
        closest: () => childButton,
      },
    })

    expect(childClicks).toBe(1)
    expect(advanced).toBe(0)
  })

  it('allows the fixed advance action even when panel click advancing is disabled', () => {
    let advanced = 0
    const element = StoryDialoguePanel({
      children: <p>대사 내용</p>,
      canAdvance: false,
      advanceLabel: '다음',
      onAdvance: () => {
        advanced += 1
      },
    })

    const advanceAction = element.props.children[1]
    const advanceButton = advanceAction.props.children
    advanceButton.props.onClick({ stopPropagation: () => undefined })

    expect(advanced).toBe(1)
  })
})
