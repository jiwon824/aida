import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import RagIntroScreen from './RagIntroScreen'

describe('RagIntroScreen', () => {
  it('renders the wireframe-style mission start screen', () => {
    const html = renderToStaticMarkup(<RagIntroScreen onNext={vi.fn()} />)

    expect(html).toContain('rag-mission-frame')
    expect(html).toContain('자료 카드 미니게임')
    expect(html).toContain('MISSION START')
    expect(html).toContain('시작하면 자료 카드 3장이 펼쳐져요.')
    expect(html).toContain('주민 등록에 넣을 수 있는 자료를 골라보세요.')
    expect(html).toContain('rag-intro-start-panel')
    expect(html).toContain('rag-intro-start-button')
    expect(html).toContain('시작하기')
    expect(html).not.toContain('rag-card-select-grid')
  })
})
