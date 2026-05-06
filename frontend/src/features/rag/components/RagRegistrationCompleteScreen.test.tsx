import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { MOCK_RESIDENT_PROFILE } from '../data/mockResidentProfile'
import RagRegistrationCompleteScreen from './RagRegistrationCompleteScreen'

describe('RagRegistrationCompleteScreen', () => {
  it('renders the completed resident profile without next action by default', () => {
    const html = renderToStaticMarkup(
      <RagRegistrationCompleteScreen profile={MOCK_RESIDENT_PROFILE} />,
    )

    expect(html).toContain('진짜 주민 등록 완료')
    expect(html).toContain(MOCK_RESIDENT_PROFILE.nickname)
    expect(html).toContain(MOCK_RESIDENT_PROFILE.favoriteColor)
    expect(html).toContain(MOCK_RESIDENT_PROFILE.favoriteFood)
    expect(html).not.toContain('다음으로')
    expect(html).not.toContain('data-character="user"')
  })

  it('renders next action only when onNext is provided', () => {
    const html = renderToStaticMarkup(
      <RagRegistrationCompleteScreen profile={MOCK_RESIDENT_PROFILE} onNext={vi.fn()} />,
    )

    expect(html).toContain('다음으로')
  })
})
