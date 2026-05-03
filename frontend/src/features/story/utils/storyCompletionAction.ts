export type StoryEntryMode = 'onboarding' | 'authenticated'

export type StoryCompletionAction = {
  label: string
  to: string
}

export function getStoryCompletionAction(entryMode: StoryEntryMode): StoryCompletionAction {
  if (entryMode === 'onboarding') {
    return {
      label: '마을 이름 만들기',
      to: '/signup',
    }
  }

  return {
    label: '직접 실험하기',
    to: '/pet',
  }
}
