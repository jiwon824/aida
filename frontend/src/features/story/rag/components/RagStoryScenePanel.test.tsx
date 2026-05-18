import { getRagStoryScene } from '../../data/ragStory'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import type { StoryScene } from '../../types'
import type { StoryProfileDraft } from '../../utils/storyProfileDraft'
import RagStoryScenePanel from './RagStoryScenePanel'

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: null,
  }),
}))

const profile: StoryProfileDraft = {
  nickname: 'tester',
  favoriteColor: 'green',
  favoriteFood: 'ramen',
}

function renderPanel(
  scene: StoryScene,
  options?: Partial<React.ComponentProps<typeof RagStoryScenePanel>>,
) {
  return renderToStaticMarkup(
    <RagStoryScenePanel
      scene={scene}
      storyProfile={profile}
      isEnding={false}
      lastFeedback=""
      savingCompletion={false}
      entryMode="authenticated"
      onAdvance={() => {}}
      onSelectChoice={() => {}}
      {...options}
    />,
  )
}

describe('RagStoryScenePanel', () => {
  it('falls back to the generic dialogue panel when the speaker mapping fails', () => {
    const html = renderPanel({
      id: 'rag-s999',
      chapter: 'Ch.03',
      kind: 'dialogue',
      title: 'unknown',
      speaker: 'unknown',
      body: 'body',
      nextSceneId: 'rag-s1000',
    })

    expect(html).toContain('story-scene-dialogue-panel')
    expect(html).not.toContain('story-character-dialogue')
  })

  it('does not render the removed handoff CTA for normal rag dialogue scenes', () => {
    const html = renderPanel({
      id: 'rag-s218',
      sourceId: 'S218',
      chapter: 'Ch.03',
      kind: 'dialogue',
      title: 'guide prompt',
      speaker: 'guide',
      body: 'body',
      nextSceneId: null,
    })

    expect(html).toContain('story-scene-dialogue-panel')
    expect(html).not.toContain('체험하러 가기')
  })

  it('renders the evidence card for ending scenes from S248 onward', () => {
    const html = renderPanel(
      {
        id: 'rag-s248',
        sourceId: 'S248',
        chapter: 'Ch.03',
        kind: 'dialogue',
        title: 'ending',
        speaker: 'AI',
        body: 'body',
        nextSceneId: 'rag-s249',
      },
      { isEnding: true },
    )

    expect(html).toContain('rag-story-evidence-card')
    expect(html).toContain('tester')
  })

  it('hides the entire rag dialogue panel while the cappy transition is active', () => {
    const html = renderPanel(
      {
        id: 'rag-s211',
        sourceId: 'S211',
        chapter: 'Ch.03',
        kind: 'stage',
        title: 'transition',
        speaker: '',
        body: 'body',
        nextSceneId: 'rag-s212',
      },
      { isTransitioningCappy: true },
    )

    expect(html).toBe('')
  })

  it('applies the rag portrait normalization class for mapped speakers', () => {
    const scene = getRagStoryScene('rag-s196')
    const html = renderPanel(scene)

    expect(html).toContain('story-character-portrait rag-portrait rag-portrait-community-bot')
  })
})
