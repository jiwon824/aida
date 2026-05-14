import type { LearningScenarioCode, LearningScenarioProgress } from '@/features/story/utils/storyProgress'
import { getStoryLauncherState } from '@/features/story/utils/storyProgress'
import type { StoryEntryMode } from '@/features/story/utils/storyCompletionAction'

type FetchProgress = () => Promise<LearningScenarioProgress>

const pendingAuthenticatedScenarioRequests = new WeakMap<FetchProgress, Promise<StoryScenarioState>>()

export type StoryScenarioState = {
  scenarioCode: LearningScenarioCode | null
  redirectTo: string | null
}

export async function resolveStoryScenario(
  entryMode: StoryEntryMode,
  fetchProgress: FetchProgress,
): Promise<StoryScenarioState> {
  if (entryMode === 'onboarding') {
    return {
      scenarioCode: 'PET',
      redirectTo: null,
    }
  }

  const pendingRequest = pendingAuthenticatedScenarioRequests.get(fetchProgress)
  if (pendingRequest) {
    return pendingRequest
  }

  const request = (async () => {
      try {
        const launcherState = getStoryLauncherState(await fetchProgress())
        if (launcherState.status === 'completed') {
          return {
            scenarioCode: null,
            redirectTo: '/home',
          }
        }

        return {
          scenarioCode: launcherState.scenarioCode,
          redirectTo: null,
        }
      } catch {
        return {
          scenarioCode: 'PET' as LearningScenarioCode,
          redirectTo: null,
        }
      } finally {
        pendingAuthenticatedScenarioRequests.delete(fetchProgress)
      }
    })()

  pendingAuthenticatedScenarioRequests.set(fetchProgress, request)
  return request
}
