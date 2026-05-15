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

  it('wires collection character guidance into the MNIST experience layout', () => {
    const source = readFileSync(__dirname + '/MnistStoryScenePanel.tsx', 'utf8')

    expect(source).toContain('collectionReactionSlot')
    expect(source).toContain('scriptFinalTestPredictions')
    expect(source).toContain('displayVariant="story"')
    expect(source).toContain("experienceState.step === 'collect-cards'")
    expect(source).toContain('story-mnist-collection-reaction')
    expect(source).toContain('story-mnist-collection-reaction-character')
    expect(source).toContain('!showCollectionReaction')
  })

  it('renders the ready-to-train screen as a character celebration with child training guidance', () => {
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
    expect(html).toContain('story-character-dialogue')
    expect(html).toContain('아이')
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

  it('shows child dialogue that asks the learner to start AI training', () => {
    const html = renderToStaticMarkup(
      <MnistStoryScenePanel onComplete={() => {}} previewStep="ready-to-train" />,
    )

    expect(html).toContain('story-character-dialogue')
    expect(html).toContain('아이')
    expect(html).toContain('이제 AI 학습 시작 버튼을 눌러서, 우체국 AI가 숫자 카드를 배워보게 하자!')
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
    expect(html).toContain('mnist-story-augment-mega-stage')
    expect(html).toContain('mnist-story-augment-mega-card')
  })

  it('passes a stable memoized preview initial state into the MNIST experience', () => {
    const source = readFileSync(__dirname + '/MnistStoryScenePanel.tsx', 'utf8')

    expect(source).toContain('const initialExperienceState = useMemo')
    expect(source).toContain('initialState={previewStep ? initialExperienceState : undefined}')
    expect(source).not.toContain('initialState={previewStep ? createPreviewInitialState(previewStep) : undefined}')
  })

  it('renders the final handwritten test instruction as a focused character bubble', () => {
    const html = renderToStaticMarkup(
      <MnistStoryScenePanel onComplete={() => {}} previewStep="test-draw" />,
    )

    expect(html).toContain('mnist-story-experience test-draw focused-test')
    expect(html).toContain('mnist-story-guide-reaction')
    expect(html).toContain('mnist-speech-bubble mnist-speech-bubble-left mnist-story-guide-reaction-bubble')
    expect(html).toContain('guide-child-point-left.webp')
    expect(html).toContain('회색 3을 따라 써보자.')
    expect(html).not.toContain('story-character-dialogue')
    expect(html).not.toContain('story-mnist-character-reaction is-test-reaction')
    expect(html).not.toContain('mnist-story-test-coachmark')
    expect(html).not.toContain('AI에게 손글씨 숫자를 보여주세요')
  })

  it('renders final test AI results as a post office AI bubble', () => {
    const html = renderToStaticMarkup(
      <MnistStoryScenePanel onComplete={() => {}} previewStep="test-result" />,
    )

    expect(html).toContain('mnist-story-experience test-result focused-test')
    expect(html).toContain('mnist-story-postoffice-ai')
    expect(html).toContain('mnist-story-postoffice-sprite is-idle')
    expect(html).toContain('postoffice_bot_pixel_idle_1.webp')
    expect(html).toContain('mnist-story-postoffice-bubble')
    expect(html).toContain('이건 3입니다')
    expect(html).not.toContain('postoffice_bot.webp')
    expect(html).not.toContain('story-mnist-character-reaction is-test-reaction')
    // 후반 test 결과 단계에선 봇 말풍선과 함께 아이 캐릭터 narrative가 하단 dialogue 영역에 표시
    expect(html).toContain('story-character-dialogue')
    expect(html).toContain('이제 몰랐던 3을 학습했네!')
  })
})
