import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import MnistStoryExperience from './MnistStoryExperience'

describe('MnistStoryExperience', () => {
  it('keeps the initial drawing step focused on the writing area and action buttons', () => {
    const html = renderToStaticMarkup(<MnistStoryExperience />)

    expect(html).toContain('mnist-story-target')
    expect(html).toContain('mnist-story-pad')
    expect(html).toContain('mnist-story-action')
    expect(html).not.toContain('mnist-story-mission')
    expect(html).not.toContain('여기에 크게 써요')
  })

  it('shows only the AI result and next action on the first result step', () => {
    const html = renderToStaticMarkup(
      <MnistStoryExperience
        initialState={{
          step: 'baseline-result',
          targetDigit: 3,
          collectedCount: 0,
          requiredCount: 3,
        }}
      />,
    )

    expect(html).toContain('AI가 본 숫자')
    expect(html).toContain('<strong>5</strong>')
    expect(html).toContain('다음')
    expect(html).not.toContain('mnist-story-mission')
    expect(html).not.toContain('3을 5로 헷갈렸어요')
    expect(html).not.toContain('숫자 카드 모으기')
  })

  it('keeps the collection step focused on progress, card slots, and save action', () => {
    const html = renderToStaticMarkup(
      <MnistStoryExperience
        initialState={{
          step: 'collect-cards',
          targetDigit: 3,
          collectedCount: 1,
          requiredCount: 3,
        }}
      />,
    )

    expect(html).toContain('카드 1/3')
    expect(html).toContain('카드 저장하기')
    expect(html).toContain('mnist-story-card-row')
    expect(html).not.toContain('미션')
    expect(html).not.toContain('3 손글씨 카드 만들기')
    expect(html).not.toContain('AI가 다시 배울 수 있게')
    expect(html).not.toContain('3 카드 저장하기')
  })
})
