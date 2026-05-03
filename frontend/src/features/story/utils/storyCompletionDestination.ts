import type { LearningScenarioCode, LearningScenarioProgress } from '@/features/story/utils/storyProgress'
import { getStoryLauncherState } from '@/features/story/utils/storyProgress'
import type { StoryEntryMode } from '@/features/story/utils/storyCompletionAction'

type CompleteScenario = (scenarioCode: LearningScenarioCode) => Promise<unknown>
type FetchProgress = () => Promise<LearningScenarioProgress>

export async function resolveStoryCompletionDestination(
  entryMode: StoryEntryMode,
  scenarioCode: LearningScenarioCode,
  completeScenario: CompleteScenario,
  fetchProgress: FetchProgress,
) {
  if (entryMode === 'onboarding') return '/signup'

  try {
    await completeScenario(scenarioCode)
    const launcherState = getStoryLauncherState(await fetchProgress())
    return launcherState.status === 'completed' ? '/pet' : '/story'
  } catch {
    return '/story'
  }
}
