import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import MnistMiniChoiceScene from './MnistMiniChoiceScene'

describe('MnistMiniChoiceScene', () => {
  it('renders three animated number card choices for the mini choice question', () => {
    const html = renderToStaticMarkup(<MnistMiniChoiceScene onComplete={() => {}} />)

    expect(html).toContain('story-mnist-mini-choice-scene')
    expect(html).toContain('어떤 숫자 카드를 보여줄까?')
    expect(html).not.toContain('우체국 AI가')
    expect(html).not.toContain('숫자를 조금씩 다른 모양으로 쓰고')
    expect(html).not.toContain('3만 똑같은 모양으로 계속 쓴다.')
    expect(html).not.toContain('가장 예쁘게 쓴 숫자만 보여준다.')
    expect(html).toContain('story-mnist-choice-card-back')
    expect(html).toContain('story-mnist-choice-card-front')
    expect(html).not.toContain('story-blob-card')
  })

  it('renders the mini choice title with a separate decorative background layer', () => {
    const html = renderToStaticMarkup(<MnistMiniChoiceScene onComplete={() => {}} />)

    expect(html).toContain('story-mnist-mini-choice-title')
    expect(html).toContain('story-mnist-mini-choice-title-bg')
    expect(html).toContain('preserveAspectRatio="none"')
    expect(html).not.toContain('story-blob-title')
  })

  it('calls onComplete with the selected choice id after a short delay', () => {
    vi.useFakeTimers()
    const onComplete = vi.fn()

    const { getByText } = require('@testing-library/react').render(
      <MnistMiniChoiceScene onComplete={onComplete} />,
    )

    getByText('다양한 숫자 손글씨에 이름표를 맞게 붙인 카드').click()
    expect(onComplete).not.toHaveBeenCalled()

    vi.advanceTimersByTime(500)
    expect(onComplete).toHaveBeenCalledWith('diverse')

    vi.useRealTimers()
  })
})
