import { describe, expect, it } from 'vitest'

import {
  type StoryProfileDraft,
  clearStoryProfileDraft,
  createMemoryStoryProfileDraftStorage,
  loadStoryProfileDraft,
  saveStoryProfileDraft,
} from './storyProfileDraft'

describe('storyProfileDraft', () => {
  it('returns defaults when no draft has been saved', () => {
    const storage = createMemoryStoryProfileDraftStorage()

    expect(loadStoryProfileDraft(storage)).toEqual({
      nickname: '새 입주자',
      favoriteColor: '노란색',
      favoriteFood: '떡볶이',
    })
  })

  it('saves and reloads the resident card values', () => {
    const storage = createMemoryStoryProfileDraftStorage()
    const draft: StoryProfileDraft = {
      nickname: '호기심 탐험가',
      favoriteColor: '초록색',
      favoriteFood: '김밥',
    }

    saveStoryProfileDraft(draft, storage)

    expect(loadStoryProfileDraft(storage)).toEqual(draft)
  })

  it('fills missing values from defaults when stored data is partial', () => {
    const storage = createMemoryStoryProfileDraftStorage()

    storage.setItem(
      'aida:story-profile-draft',
      JSON.stringify({
        nickname: '모험가',
        favoriteColor: '',
      }),
    )

    expect(loadStoryProfileDraft(storage)).toEqual({
      nickname: '모험가',
      favoriteColor: '노란색',
      favoriteFood: '떡볶이',
    })
  })

  it('clears the saved resident card values', () => {
    const storage = createMemoryStoryProfileDraftStorage()
    const defaultDraft = loadStoryProfileDraft(storage)

    saveStoryProfileDraft({
      nickname: 'tester',
      favoriteColor: 'green',
      favoriteFood: 'cake',
    }, storage)

    clearStoryProfileDraft(storage)

    expect(loadStoryProfileDraft(storage)).toEqual(defaultDraft)
  })
})
