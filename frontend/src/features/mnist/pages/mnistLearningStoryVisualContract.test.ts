import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

const pageSource = readFileSync('src/features/mnist/pages/MnistPage.tsx', 'utf8')
const css = readFileSync('src/features/mnist/pages/mnist.css', 'utf8').replace(/\r\n/g, '\n')

function cssBlock(selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = css.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{(?<body>[^}]*)\\}`))

  return match?.groups?.body ?? ''
}

function cssBlocks(selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const matches = css.matchAll(new RegExp(`(?:^|\\n)${escaped}\\s*\\{(?<body>[^}]*)\\}`, 'g'))

  return Array.from(matches, (match) => match.groups?.body ?? '').join('\n')
}

describe('MNIST learning story visual contract', () => {
  it('maps the normal MNIST learning stages to story surface classes', () => {
    expect(pageSource).toContain('mnist-layout-story-${showStoryPrelude ? "prelude" : currentStage}')
    expect(pageSource).toContain('mnist-story-collect-board')
    expect(pageSource).toContain('mnist-story-train-screen')
    expect(pageSource).toContain('mnist-story-result-screen')
  })

  it('starts the first MNIST tutorial with a misconception-safe story prelude', () => {
    expect(pageSource).toContain('showStoryPrelude')
    expect(pageSource).toContain('MnistStoryPreludeScreen')
    expect(pageSource).toContain('MNIST_STORY_PRELUDE_DIALOGUES')
    expect(pageSource).toContain('setShowStoryPrelude(true)')
    expect(pageSource).toContain('아직 워니 손글씨 예시를 충분히 보지 못해서 헷갈리는 거야')
    expect(pageSource).toContain('먼저 네 손글씨도 어떻게 읽는지 테스트해보자')
    expect(pageSource).not.toContain('고장')
  })

  it('paces the MNIST prelude dialogue with a typewriter step flow', () => {
    expect(pageSource).toContain('function MnistStoryTypewriterText')
    expect(pageSource).toContain('preludeDialogueIndex')
    expect(pageSource).toContain('isDialogueComplete')
    expect(pageSource).toContain('disabled={!isDialogueComplete}')
    expect(pageSource).toContain('event.code !== "Space"')
    expect(pageSource).toContain('event.preventDefault()')
    expect(pageSource).toContain('{isLastDialogue ? "테스트해보기" : "다음"}')
    expect(pageSource).not.toContain('<p>\n            우체국 AI가 일부러 틀리는 건 아니야')
  })

  it('uses a paced child guide for the baseline MNIST test', () => {
    const sceneBlock = cssBlock('.mnist-story-test-scene')
    const guideBlock = cssBlock('.mnist-story-test-dialogue')
    const storyBoardBlock = cssBlock('.mnist-story-test-board')
    const padStackBlock = cssBlock('.mnist-story-test-pad-stack')
    const childCoachBlock = cssBlock('.mnist-story-test-child-coach')

    expect(pageSource).toContain('MNIST_STORY_TEST_GUIDE_DIALOGUES')
    expect(pageSource).toContain('function MnistStoryTestGuide')
    expect(pageSource).toContain('showBaselineGuide')
    expect(pageSource).toContain('isBaselineGuideActive')
    expect(pageSource).toContain('window.addEventListener("keydown", handleKeyDown)')
    expect(pageSource).toContain('여기가 곧 네 손글씨 숫자를 테스트할 카드야.')
    expect(pageSource).toContain('다음을 누르면 이 카드에 숫자를 써보고, 우체국 AI 반응을 자유롭게 확인할 거야.')
    expect(pageSource).toContain('MIN_BASELINE_TEST_COUNT = 2')
    expect(pageSource).toContain('testCount >= MIN_BASELINE_TEST_COUNT')
    expect(pageSource).toContain('한 번 더 써보기')
    expect(pageSource).toContain('mnist-story-test-child-coach')
    expect(pageSource).toContain('mnist-story-test-pad-stack')
    expect(pageSource).toContain('다른 모양으로 한 번 더 써보자. AI가 어떻게 읽는지 비교해볼 수 있어.')
    expect(pageSource).toContain('{hasBaselineResult && !canProceed && !isBaselineGuideActive ? (')
    expect(pageSource).toContain('isDisabled={isBaselineGuideActive}')
    expect(pageSource).not.toContain('3번 그려 AI 반응을 확인해요.')
    expect(pageSource).toContain('{isLastDialogue ? "시작" : "다음"}')
    expect(pageSource).toContain('onComplete={() => setShowBaselineGuide(false)}')
    expect(sceneBlock).toContain('position: relative')
    expect(sceneBlock).toContain('min-height: 0')
    expect(sceneBlock).toContain('overflow: hidden')
    expect(sceneBlock).toContain('calc(clamp(144px, 20dvh, 176px) + clamp(12px, 2dvh, 22px))')
    expect(pageSource).not.toContain("isBaselineGuideActive ? 'is-guide-active' : ''")
    expect(css).not.toContain('.mnist-story-test-board.is-guide-active')
    expect(storyBoardBlock).toContain('grid-template-columns: minmax(300px, max-content) minmax(220px, 300px)')
    expect(storyBoardBlock).toContain('column-gap: clamp(16px, 2.4vw, 28px)')
    expect(cssBlock('.mnist-story-test-pad.is-guide-preview .mnist-story-test-canvas'))
      .toContain('pointer-events: none')
    expect(cssBlock('.mnist-story-guide-muted')).toContain('visibility: hidden')
    expect(padStackBlock).toContain('position: relative')
    expect(padStackBlock).toContain('justify-self: end')
    expect(padStackBlock).toContain('transform: translateY(clamp(-34px, -4dvh, -20px))')
    expect(childCoachBlock).toContain('grid-template-columns: auto minmax(0, 1fr)')
    expect(childCoachBlock).toContain('top: calc(100% + clamp(8px, 1.4dvh, 14px))')
    expect(childCoachBlock).toContain('left: 0')
    expect(childCoachBlock).toContain('width: min(340px, 100%)')
    expect(guideBlock).toContain('grid-template-columns: auto minmax(0, 1fr) auto')
    expect(guideBlock).toContain('width: 100%')
    expect(guideBlock).toContain('min-height: clamp(144px, 20dvh, 176px)')
    expect(guideBlock).toContain('bottom: 0')
    expect(guideBlock).not.toContain('display: none')
  })

  it('uses the story post office background as a full-viewport learning stage', () => {
    const layoutBlock = cssBlock('.mnist-layout-story')
    const backgroundBlock = cssBlock('.mnist-learning-story-background')
    const overlayBlock = cssBlock('.mnist-layout-story::before')

    expect(layoutBlock).toContain('box-sizing: border-box')
    expect(layoutBlock).toContain('height: 100dvh')
    expect(layoutBlock).toContain('min-height: 0')
    expect(layoutBlock).toContain('padding: clamp(24px, 4vmin, 46px)')
    expect(backgroundBlock).toContain('background-size: cover')
    expect(overlayBlock).toContain('background: rgb(0 0 0 / 72%)')
  })

  it('adopts story MNIST card, pad, and action treatment for collection and training', () => {
    const collectBlock = cssBlock('.mnist-layout-story .mnist-story-collect-board')
    const panelBlock = cssBlocks('.mnist-layout-story .mnist-panel')
    const canvasShellBlock = cssBlock('.mnist-layout-story .mnist-canvas-shell')

    expect(collectBlock).toContain('grid-template-columns: minmax(300px, 0.82fr) minmax(360px, 1fr)')
    expect(panelBlock).toContain('border: 3px solid #5b3b1e')
    expect(panelBlock).toContain('background: #fff8dc')
    expect(canvasShellBlock).toContain('#fff8e8')
    expect(canvasShellBlock).toContain('box-shadow:')
    expect(css).toContain('.mnist-layout-story .mnist-action-button,\n.mnist-layout-story .mnist-next-button')
    expect(css).toContain('box-shadow: 0 5px 0 #8b5a24')
    expect(css).toContain('.mnist-layout-story .mnist-story-train-screen .mnist-train-panel')
    expect(css).toContain('animation: mnist-story-element-enter')
  })

  it('uses story dialogue and character staging for the MNIST prelude', () => {
    const preludeBlock = cssBlock('.mnist-story-prelude-scene')
    const castBlock = cssBlock('.mnist-story-prelude-cast')
    const dialogueBlock = cssBlock('.mnist-story-prelude-dialogue')

    expect(preludeBlock).toContain('width: min(1040px, 100%)')
    expect(preludeBlock).toContain('position: relative')
    expect(preludeBlock).toContain('flex: 1')
    expect(preludeBlock).toContain('place-items: center')
    expect(preludeBlock).toContain('padding: clamp(20px, 3dvh, 34px) 0 clamp(190px, 25dvh, 232px)')
    expect(castBlock).toContain('grid-template-columns: repeat(3, minmax(0, 1fr))')
    expect(castBlock).toContain('width: 100%')
    expect(castBlock).toContain('padding-top: clamp(34px, 7dvh, 70px)')
    expect(castBlock).toContain('margin: 0')
    expect(castBlock).not.toContain('transform:')
    expect(dialogueBlock).toContain('position: absolute')
    expect(dialogueBlock).toContain('bottom: 0')
    expect(dialogueBlock).toContain('border: 3px solid #5b3b1e')
    expect(dialogueBlock).toContain('background: #fff8dc')
    expect(pageSource).toContain('className="mnist-story-prelude-skip"')
    expect(pageSource).toContain('onClick={onStartTest}')
    expect(cssBlock('.mnist-story-prelude-skip')).toContain('bottom: calc(clamp(144px, 20dvh, 176px) + clamp(18px, 2.6dvh, 30px))')
    expect(cssBlock('.mnist-story-prelude-copy')).toContain('min-height: clamp(94px, 12dvh, 118px)')
    expect(css).toContain('story-mnist-prelude-caret')
    expect(css).toContain('story-mnist-wonni-foot-tap')
    expect(css).toContain('story-mnist-prelude-pop')
  })
})
