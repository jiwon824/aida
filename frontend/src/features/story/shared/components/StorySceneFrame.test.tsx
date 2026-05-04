import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import type { StoryScene } from '../../types'
import StorySceneFrame from './StorySceneFrame'

const scene: StoryScene = {
  id: 'S001',
  chapter: 'CH01',
  kind: 'dialogue',
  title: 'AI 마을에 오신 걸 환영해요',
  speaker: '선생님',
  body: 'AI 친구들이 사는 마을이에요.',
}

describe('StorySceneFrame', () => {
  it('renders a full scene background and an overlay slot', () => {
    const html = renderToStaticMarkup(
      <StorySceneFrame scene={scene}>
        <p>대사 자리</p>
      </StorySceneFrame>,
    )

    expect(html).toContain('story-scene-background')
    expect(html).toContain('story-scene-content')
    expect(html).not.toContain('story-scene-dialogue-panel')
  })

  it('keeps the visual area hidden from screen readers', () => {
    const html = renderToStaticMarkup(
      <StorySceneFrame scene={scene}>
        <p>대사 자리</p>
      </StorySceneFrame>,
    )

    expect(html).toContain('aria-hidden="true"')
  })

  it('does not render chapter or title chrome inside the scene frame', () => {
    const html = renderToStaticMarkup(
      <StorySceneFrame scene={scene}>
        <p>대사 자리</p>
      </StorySceneFrame>,
    )

    expect(html).not.toContain('CH01')
    expect(html).not.toContain('AI 마을에 오신 걸 환영해요')
  })

  it('does not expose placeholder labels inside the scene background', () => {
    const html = renderToStaticMarkup(
      <StorySceneFrame scene={scene}>
        <p>대사 자리</p>
      </StorySceneFrame>,
    )

    expect(html).not.toContain('고양이')
    expect(html).not.toContain('강아지')
  })
})
