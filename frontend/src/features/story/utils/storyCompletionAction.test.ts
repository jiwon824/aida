import { describe, expect, it } from 'vitest'

import { getStoryCompletionAction } from './storyCompletionAction'

describe('getStoryCompletionAction', () => {
  it('sends onboarding users to signup after the story', () => {
    expect(getStoryCompletionAction('onboarding')).toEqual({
      label: '마을 이름 만들기',
      to: '/signup',
    })
  })

  it('sends authenticated users to advanced mode after the story', () => {
    expect(getStoryCompletionAction('authenticated')).toEqual({
      label: '직접 실험하기',
      to: '/pet',
    })
  })
})
