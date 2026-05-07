import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import MnistMiniChoiceScene from './MnistMiniChoiceScene'

describe('MnistMiniChoiceScene', () => {
  it('renders three animated number card choices for the mini choice question', () => {
    const html = renderToStaticMarkup(<MnistMiniChoiceScene onComplete={() => {}} />)

    expect(html).toContain('story-mnist-mini-choice-scene')
    expect(html).toContain('우체국 AI가 3을 5로 헷갈렸어.')
    expect(html).toContain('어떤 숫자 카드를 보여주면 도움이 될까?')
    expect(html).toContain('숫자를 조금씩 다른 모양으로 쓰고, 이름표를 맞게 붙인다.')
    expect(html).toContain('3만 똑같은 모양으로 계속 쓴다.')
    expect(html).toContain('가장 예쁘게 쓴 숫자만 보여준다.')
    expect(html).toContain('story-mnist-choice-card-back')
  })

  it('can render the correct choice as selected with the diversity explanation', () => {
    const html = renderToStaticMarkup(
      <MnistMiniChoiceScene selectedChoiceId="diverse" onComplete={() => {}} />,
    )

    expect(html).toContain('is-selected')
    expect(html).toContain('맞아.')
    expect(html).toContain('한 가지 모양만 보면')
    expect(html).toContain('같은 숫자도 여러 모습으로 써서 숫자 카드를 만들어보자.')
  })

  it('can render each wrong choice with its own feedback copy', () => {
    const sameThreeHtml = renderToStaticMarkup(
      <MnistMiniChoiceScene selectedChoiceId="same-three" onComplete={() => {}} />,
    )
    const prettyOnlyHtml = renderToStaticMarkup(
      <MnistMiniChoiceScene selectedChoiceId="pretty-only" onComplete={() => {}} />,
    )

    expect(sameThreeHtml).toContain('똑같은 3만 계속 보여주면')
    expect(sameThreeHtml).toContain('같은 3도 여러 모습으로 써서 알려주는 게 좋아.')
    expect(prettyOnlyHtml).toContain('편지 주소가 항상 예쁘게 쓰여 있지는 않아.')
    expect(prettyOnlyHtml).toContain('급하게 쓴 글씨도 있고, 삐뚤게 쓴 글씨도 있지.')
  })
})
