import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import RagIntroScreen from './RagIntroScreen'

describe('RagIntroScreen', () => {
  it('renders the mini game intro without selectable card controls', () => {
    const html = renderToStaticMarkup(<RagIntroScreen onNext={vi.fn()} />)

    expect(html).toContain('rag-mission-frame')
    expect(html).toContain('자료 카드 선택 미션')
    expect(html).toContain('rag-intro-wireframe')
    expect(html).toContain('rag-intro-game-title')
    expect(html).toContain('rag-intro-start-panel')
    expect(html).toContain('rag-intro-start-kicker')
    expect(html).toContain('rag-intro-start-button')
    expect(html).toContain('자료 카드 미니게임')
    expect(html).toContain('시작하면 자료 카드 3장이 펼쳐져요.')
    expect(html).toContain('<br/>')
    expect(html).toContain('주민 등록에 넣을 수 있는 자료를 골라보세요.')
    expect(html).not.toContain('발화/강조: 호호')
    expect(html).not.toContain('플레이어 조작 UI')
    expect(html).not.toContain('근거/자료')
    expect(html).not.toContain('rag-scene-layer')
    expect(html).not.toContain('data-character="hoho"')
    expect(html).not.toContain('data-character="office-ai"')
    expect(html).not.toContain('data-character="cappy"')
    expect(html).not.toContain('story-character-dialogue right')
    expect(html).not.toContain('story-dialogue-speaker')
    expect(html).not.toContain('story-scene-dialogue-panel')
    expect(html).not.toContain('story-text-action')
    expect(html).not.toContain('사무소 AI')
    expect(html).toContain('시작하기')
    expect(html).toContain('인터랙션 미니게임')
    expect(html).not.toContain('미니게임 준비')
    expect(html).not.toContain('준비가 되면 시작하기를 눌러주세요.')
    expect(html).not.toContain('data-character="user"')
  })
})
