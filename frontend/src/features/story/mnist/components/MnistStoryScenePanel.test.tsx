import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import MnistStoryScenePanel from './MnistStoryScenePanel'

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: null,
  }),
}))

describe('MnistStoryScenePanel', () => {
  it('renders the MNIST interaction inside a story-frame layer with a coaching dialogue panel', () => {
    const html = renderToStaticMarkup(<MnistStoryScenePanel onComplete={() => {}} />)

    expect(html).toContain('story-mnist-interaction-layer')
    expect(html).toContain('mnist-story-experience')
    expect(html).toContain('story-scene-dialogue-panel')
    expect(html).toContain('story-dialogue-speaker')
    expect(html).toContain('아이')
    expect(html).not.toContain('mnist-story-page')
  })

  it('shows coaching message as character dialogue in the lower area', () => {
    const html = renderToStaticMarkup(<MnistStoryScenePanel onComplete={() => {}} />)

    expect(html).toContain('story-character-dialogue')
    expect(html).toContain('화면에 나온 숫자를 보고 손글씨로 써보자.')
  })

  it('uses the speaker-aware coaching dialogue and portrait mapping', () => {
    const source = readFileSync(__dirname + '/MnistStoryScenePanel.tsx', 'utf8')

    expect(source).toContain('getMnistStoryExperienceCoachingDialogue')
    expect(source).toContain('getMnistStoryExperienceCharacterReaction')
    expect(source).not.toContain('getMnistStoryExperienceCollectionFeedbackDialogue')
    expect(source).not.toContain('onCollectionFeedback')
    expect(source).not.toContain('setTimeout')
    expect(source).not.toContain('clearTimeout')
    expect(source).toContain('wonni-idle-1.webp')
    expect(source).toContain('wonni-jump-1.webp')
    expect(source).toContain('postoffice_bot.webp')
  })

  it('renders repeated collection guidance as a lightweight Wonni bubble instead of the lower dialogue area', () => {
    const source = readFileSync(__dirname + '/MnistStoryScenePanel.tsx', 'utf8')

    expect(source).toContain('visibleCoachingDialogue')
    expect(source).toContain('characterReaction')
    expect(source).not.toContain('reactionMessageIndex')
    expect(source).toContain('CHARACTER_REACTION_IMAGES')
    expect(source).toContain('story-mnist-character-reaction')
    expect(source).toContain('story-mnist-character-reaction-bubble')
  })

  it('renders the ready-to-train screen as a character celebration without the lower AI dialogue', () => {
    const html = renderToStaticMarkup(
      <MnistStoryScenePanel onComplete={() => {}} previewStep="ready-to-train" />,
    )

    expect(html).not.toContain('mnist-story-train-ready')
    expect(html).toContain('story-mnist-ready-cheer')
    expect(html).toContain('30장 다 모았다!')
    expect(html).toContain('최고야, 카드가 가득 찼어!')
    expect(html).toContain('내가 해냈어!')
    expect(html).not.toContain('와, 다 모았다!')
    expect(html).toContain('player_idle_1.webp')
    expect(html).not.toContain('temp_user.webp')
    expect(html).not.toContain('story-character-dialogue')
    expect(html).not.toContain('우체국 AI')
  })

  it('uses canvas-confetti for the ready completion celebration instead of static confetti spans', () => {
    const source = readFileSync(__dirname + '/MnistStoryScenePanel.tsx', 'utf8')

    expect(source).toContain("import confetti from 'canvas-confetti'")
    expect(source).toContain('fireMnistReadyConfetti')
    expect(source).toContain('requestAnimationFrame')
    expect(source).toContain('particleCount')
    expect(source).not.toContain('READY_CONFETTI_PIECES')
    expect(source).not.toContain('story-mnist-confetti-piece')
  })

  it('connects collection and training handlers for the story-frame experience', () => {
    const html = renderToStaticMarkup(<MnistStoryScenePanel onComplete={() => {}} />)

    expect(html).toContain('mnist-story-experience')
    expect(html).toContain('data-story-learning-connected="true"')
  })

  it('can render the augmentation screen directly for development preview', () => {
    const html = renderToStaticMarkup(
      <MnistStoryScenePanel onComplete={() => {}} previewStep="augmenting" />,
    )

    expect(html).toContain('mnist-story-experience augmenting')
    expect(html).toContain('mnist-story-augment-stage')
    expect(html).toContain('mnist-story-augment-card')
  })
})
