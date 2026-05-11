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
    expect(html).toContain('아이')
    expect(html).toContain('AI의 답을 볼 때는')
    expect(html).toContain('근거')
  })

  it('shows the dangerous-question prompt before choices appear on rag-story-7', () => {
    const html = renderToStaticMarkup(
      <RagStoryOpeningCloneScreen stepNumber={7} residentProfile={residentProfile} onNext={vi.fn()} />,
    )

    expect(html).toContain('AI가')
    expect(html).toContain('정확하게 답하려면')
    expect(html).toContain('가장 중요한 건 뭐였지?')
    expect(html).not.toContain('rag-story-danger-choice-box')
    expect(html).not.toContain('story-text-action')
  })

  it('shows dialogue feedback for rag-story-8 and rag-story-9', () => {
    const successHtml = renderToStaticMarkup(
      <RagStoryOpeningCloneScreen stepNumber={8} residentProfile={residentProfile} onNext={vi.fn()} />,
    )
    const failureHtml = renderToStaticMarkup(
      <RagStoryOpeningCloneScreen stepNumber={9} residentProfile={residentProfile} onNext={vi.fn()} />,
    )

    expect(successHtml).toContain('좋아요!')
    expect(successHtml).toContain('정확한 자료')
    expect(failureHtml).toContain('조금 위험해요')
    expect(failureHtml).toContain('다시 골라볼까요?')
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
