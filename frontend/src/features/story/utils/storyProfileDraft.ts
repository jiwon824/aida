export type StoryProfileDraft = {
  nickname: string
  favoriteColor: string
  favoriteFood: string
}

export type StoryProfileDraftStorage = {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
  removeItem?: (key: string) => void
}

const STORAGE_KEY = 'aida:story-profile-draft'

const DEFAULT_STORY_PROFILE_DRAFT: StoryProfileDraft = {
  nickname: '새 입주자',
  favoriteColor: '노란색',
  favoriteFood: '떡볶이',
}

function getDefaultStorage(): StoryProfileDraftStorage | null {
  if (typeof window === 'undefined' || !window.localStorage) return null
  return window.localStorage
}

function normalizeDraft(value: Partial<StoryProfileDraft> | null | undefined): StoryProfileDraft {
  return {
    nickname: value?.nickname?.trim() || DEFAULT_STORY_PROFILE_DRAFT.nickname,
    favoriteColor: value?.favoriteColor?.trim() || DEFAULT_STORY_PROFILE_DRAFT.favoriteColor,
    favoriteFood: value?.favoriteFood?.trim() || DEFAULT_STORY_PROFILE_DRAFT.favoriteFood,
  }
}

export function loadStoryProfileDraft(storage: StoryProfileDraftStorage | null = getDefaultStorage()) {
  if (!storage) return DEFAULT_STORY_PROFILE_DRAFT

  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_STORY_PROFILE_DRAFT

    return normalizeDraft(JSON.parse(raw) as Partial<StoryProfileDraft>)
  } catch {
    return DEFAULT_STORY_PROFILE_DRAFT
  }
}

export function saveStoryProfileDraft(
  draft: StoryProfileDraft,
  storage: StoryProfileDraftStorage | null = getDefaultStorage(),
) {
  if (!storage) return

  storage.setItem(STORAGE_KEY, JSON.stringify(normalizeDraft(draft)))
}

export function clearStoryProfileDraft(storage: StoryProfileDraftStorage | null = getDefaultStorage()) {
  if (!storage?.removeItem) return

  storage.removeItem(STORAGE_KEY)
}

export function createMemoryStoryProfileDraftStorage(
  seed: Record<string, string> = {},
): StoryProfileDraftStorage {
  const store = new Map(Object.entries(seed))

  return {
    getItem(key) {
      return store.get(key) ?? null
    },
    setItem(key, value) {
      store.set(key, value)
    },
    removeItem(key) {
      store.delete(key)
    },
  }
}
