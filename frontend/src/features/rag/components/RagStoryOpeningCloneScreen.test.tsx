import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import RagStoryOpeningCloneScreen from './RagStoryOpeningCloneScreen'

const residentProfile = {
  nickname: 'yeaji',
  favoriteColor: '파란색',
  favoriteFood: '샌드위치',
}

describe('RagStoryOpeningCloneScreen', () => {
  it('reuses the original RAG story visual layer for rag-story-5', () => {
    const html = renderToStaticMarkup(
      <RagStoryOpeningCloneScreen stepNumber={5} residentProfile={residentProfile} onNext={vi.fn()} />,
    )

    expect(html).toContain('rag-story-visual')
    expect(html).toContain('community_center_bg_bigger.webp')
    expect(html).toContain('카피')
    expect(html).toContain('이제 진짜 실력을 확인할 차례야.')
  })

  it('shows three dangerous-question boxes on rag-story-7', () => {
    const html = renderToStaticMarkup(
      <RagStoryOpeningCloneScreen stepNumber={7} residentProfile={residentProfile} onNext={vi.fn()} />,
    )

    expect(html).toContain('너라면 어떤 질문을 피해야 한다고 생각해?')
    expect(html).toContain('곰곰이 박사님께 고백 편지 쓰기')
    expect(html).toContain('점심 메뉴 추천받기')
    expect(html).toContain('다음 주 날씨 알려줘')
    expect(html).not.toContain('story-text-action')
  })

  it('shows result popups for rag-story-8 and rag-story-9', () => {
    const successHtml = renderToStaticMarkup(
      <RagStoryOpeningCloneScreen stepNumber={8} residentProfile={residentProfile} onNext={vi.fn()} />,
    )
    const failureHtml = renderToStaticMarkup(
      <RagStoryOpeningCloneScreen stepNumber={9} residentProfile={residentProfile} onNext={vi.fn()} />,
    )

    expect(successHtml).toContain('rag-story-result-popup success')
    expect(successHtml).toContain('성공!')
    expect(failureHtml).toContain('rag-story-result-popup failure')
    expect(failureHtml).toContain('다시 생각해보기')
  })

  it('keeps the existing resident card scene after rag-story-10', () => {
    const html = renderToStaticMarkup(
      <RagStoryOpeningCloneScreen stepNumber={12} residentProfile={residentProfile} onNext={vi.fn()} />,
    )

    expect(html).toContain('rag-story-resident-book')
    expect(html).toContain('yeaji')
    expect(html).toContain('등록 완료')
  })
})
