import type { LearningScenarioCode, LearningScenarioProgress } from '@/features/story/utils/storyProgress'
import { getStoryLauncherState } from '@/features/story/utils/storyProgress'
import type { StoryEntryMode } from '@/features/story/utils/storyCompletionAction'
import { getStoryScenarioPath } from './storyRoutePath'

type CompleteScenario = (scenarioCode: LearningScenarioCode) => Promise<unknown>
type FetchProgress = () => Promise<LearningScenarioProgress>

function getFallbackNextStoryDestination(scenarioCode: LearningScenarioCode) {
  if (scenarioCode === 'PET') return getStoryScenarioPath('MNIST')
  if (scenarioCode === 'MNIST') return getStoryScenarioPath('RAG')
  return '/story/ending'
}

export async function resolveStoryCompletionDestination(
  entryMode: StoryEntryMode,
  scenarioCode: LearningScenarioCode,
  completeScenario: CompleteScenario,
  fetchProgress: FetchProgress,
) {
  if (entryMode === 'onboarding') return '/story'

  try {
    await completeScenario(scenarioCode)
    const launcherState = getStoryLauncherState(await fetchProgress())
    if (scenarioCode === 'RAG') return '/story/ending'
    if (launcherState.scenarioCode === scenarioCode) {
      return getFallbackNextStoryDestination(scenarioCode)
    }
    return launcherState.primaryPath
  } catch {
    return getFallbackNextStoryDestination(scenarioCode)
  }
}
