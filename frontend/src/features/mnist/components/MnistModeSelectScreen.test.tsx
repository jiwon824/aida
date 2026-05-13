import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import MnistModeSelectScreen from './MnistModeSelectScreen'

const noop = vi.fn()

function renderScreen() {
  return renderToStaticMarkup(
    <MnistModeSelectScreen
      tutorialCompleted={false}
      mnistStoryCompleted
      trainingState={{
        trained: true,
        imageCount: 30,
        bestAccuracy: 0.82,
      }}
      isTrainingStateLoading={false}
      onStartTutorial={noop}
      onRestartTutorial={noop}
      onStartChallenge={noop}
      onLockedChallenge={noop}
      onStartGame={noop}
      onLockedGame={noop}
    />,
  )
}

describe('MnistModeSelectScreen', () => {
  it('uses two-line post office AI learning labels', () => {
    const html = renderScreen()

    expect(html).toContain('우체국 AI')
    expect(html).toContain('고치기')
    expect(html).toContain('학습시키기')
    expect(html).toContain('mnist-mode-card-title')
    expect(html).not.toContain('숫자 카드 모으기')
    expect(html).not.toContain('AI 배달 실력 확인')
  })

  it('uses matching guide copy and explicit explanation controls', () => {
    const html = renderScreen()

    expect(html).toContain('설명 보기')
    expect(html).toContain('고치기 설명')
    expect(html).toContain('학습시키기 설명')
    expect(html).not.toContain('AI 배달 실력')
    expect(html).not.toContain('AI를 길러보자')
    expect(html).not.toContain('확인해요')
    expect(html).not.toContain('고쳐요')
    expect(html).not.toContain('시작해요')
  })
})
