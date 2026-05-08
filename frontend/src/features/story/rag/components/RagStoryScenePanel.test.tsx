import { getRagStoryScene } from '../../data/ragStory'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import type { StoryScene } from '../../types'
import type { StoryProfileDraft } from '../../utils/storyProfileDraft'
import RagStoryScenePanel from './RagStoryScenePanel'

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
      onMoveToRagExperience={() => {}}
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

  it('renders the handoff placeholder action for the rag handoff scene', () => {
    const html = renderPanel({
      id: 'rag-handoff',
      chapter: 'Ch.03',
      kind: 'ui',
      title: 'handoff',
      speaker: '',
      body: 'body',
      placeholder: true,
    })

    expect(html).toContain('story-placeholder')
    expect(html).toContain('type="button"')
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
