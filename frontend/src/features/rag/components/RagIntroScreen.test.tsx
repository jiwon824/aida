import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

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
    expect(html).toContain('rag-intro-title-frame')
    expect(html).toContain('title_frame.webp')
    expect(html).toContain('rag-intro-start-button')
    expect(html).toContain('시작하기')
    expect(html).not.toContain('rag-card-select-grid')
  })

  it('places the title frame asset at the 1280x800 rag-1 coordinates', () => {
    const css = readFileSync(resolve(__dirname, '../pages/rag.css'), 'utf8')

    expect(css).toContain('.rag-intro-start-panel')
    expect(css).toContain('left: 66px;')
    expect(css).toContain('top: 41px;')
    expect(css).toContain('width: 1148px;')
    expect(css).toContain('height: 718px;')
  })

  it('places the rag-1 copy and button at the requested y coordinates', () => {
    const css = readFileSync(resolve(__dirname, '../pages/rag.css'), 'utf8')

    expect(css).toContain('top: 167px;')
    expect(css).toContain('top: 244px;')
    expect(css).toContain('top: 371px;')
    expect(css).toContain('top: 530px;')
  })

  it('sizes the rag-1 copy and button at the requested pixel sizes', () => {
    const css = readFileSync(resolve(__dirname, '../pages/rag.css'), 'utf8')

    expect(css).toContain('font-size: 36px;')
    expect(css).toContain('font-size: 64px;')
    expect(css).toContain('font-size: 40px;')
  })
})
