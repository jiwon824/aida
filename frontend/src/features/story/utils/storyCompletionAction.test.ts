import { describe, expect, it } from 'vitest'

import { getStoryCompletionAction } from './storyCompletionAction'

describe('getStoryCompletionAction', () => {
  it('sends onboarding users to the next story entry after registration', () => {
    expect(getStoryCompletionAction('onboarding')).toEqual({
      label: '다음 이야기로',
      to: '/story',
    })
  })

  it('sends authenticated users to advanced mode after the story', () => {
    expect(getStoryCompletionAction('authenticated')).toEqual({
      label: '직접 실험하기',
      to: '/pet',
    })
  })
})
