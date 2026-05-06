import type { LearningScenarioProgress } from '@/features/story/utils/storyProgress'
import { getStoryLauncherState } from '@/features/story/utils/storyProgress'

type FetchProgress = () => Promise<LearningScenarioProgress>

function getRedirectedPath(state: unknown) {
  if (
    typeof state === 'object' &&
    state !== null &&
    'from' in state &&
    typeof state.from === 'object' &&
    state.from !== null &&
    'pathname' in state.from &&
    typeof state.from.pathname === 'string'
  ) {
    return state.from.pathname
  }

  return null
}

export async function resolvePostLoginDestination(
  state: unknown,
  fetchProgress: FetchProgress,
) {
  const redirectedPath = getRedirectedPath(state)
  if (redirectedPath) return redirectedPath

  try {
    const launcherState = getStoryLauncherState(await fetchProgress())
    return launcherState.status === 'completed' ? '/home' : '/story'
  } catch {
    return '/story'
  }
}
