import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import MnistMiniChoiceScene from './MnistMiniChoiceScene'

describe('MnistMiniChoiceScene', () => {
  it('renders three animated number card choices for the mini choice question', () => {
    const html = renderToStaticMarkup(<MnistMiniChoiceScene onComplete={() => {}} />)

    expect(html).toContain('story-mnist-mini-choice-scene')
    expect(html).toContain('우체국 AI가 3을 5로 헷갈렸어.')
    expect(html).toContain('어떤 숫자 카드를 보여줄까?')
    expect(html).toContain('숫자를 조금씩 다른 모양으로 쓰고, 이름표를 맞게 붙인다.')
    expect(html).toContain('3만 똑같은 모양으로 계속 쓴다.')
    expect(html).toContain('가장 예쁘게 쓴 숫자만 보여준다.')
    expect(html).toContain('story-mnist-choice-card-back')
  })

  it('uses the previous AI prediction in the mini choice question', () => {
    const html = renderToStaticMarkup(
      <MnistMiniChoiceScene predictedDigit={8} onComplete={() => {}} />,
    )

    expect(html).toContain('우체국 AI가 3을 8로 헷갈렸어.')
  })

  it('calls onComplete with the selected choice id after a short delay', () => {
    vi.useFakeTimers()
    const onComplete = vi.fn()

    const { getByText } = require('@testing-library/react').render(
      <MnistMiniChoiceScene onComplete={onComplete} />,
    )

    getByText('여러 모양 + 맞는 이름표').click()
    expect(onComplete).not.toHaveBeenCalled()

    vi.advanceTimersByTime(500)
    expect(onComplete).toHaveBeenCalledWith('diverse')

    vi.useRealTimers()
  })
})
