export type StoryEntryMode = 'onboarding' | 'authenticated'

export type StoryCompletionAction = {
  label: string
  to: string
}

export function getStoryCompletionAction(entryMode: StoryEntryMode): StoryCompletionAction {
  if (entryMode === 'onboarding') {
    return {
      label: '다음 이야기로',
      to: '/story',
    }
  }

  return {
    label: '직접 실험하기',
    to: '/home',
  }
}
