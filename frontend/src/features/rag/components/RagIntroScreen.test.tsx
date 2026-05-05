import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import RagIntroScreen from './RagIntroScreen'

describe('RagIntroScreen', () => {
  it('renders the intro mission with scene characters and next action', () => {
    const html = renderToStaticMarkup(<RagIntroScreen onNext={vi.fn()} />)

    expect(html).toContain('rag-mission-frame')
    expect(html).toContain('자료 카드 찾기')
    expect(html).toContain('rag-scene-layer')
    expect(html).toContain('data-character="hoho"')
    expect(html).toContain('data-character="ai"')
    expect(html).toContain('data-character="cappy"')
    expect(html).toContain('시작하기')
    expect(html).toContain('주민 등록을 하려면')
    expect(html).not.toContain('data-character="user"')
  })
})
