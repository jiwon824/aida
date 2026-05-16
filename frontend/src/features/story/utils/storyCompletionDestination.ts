import type { LearningScenarioCode, LearningScenarioProgress } from '@/features/story/utils/storyProgress'
import { getStoryLauncherState } from '@/features/story/utils/storyProgress'
import type { StoryEntryMode } from '@/features/story/utils/storyCompletionAction'
import { getStoryScenarioPath } from './storyRoutePath'

type CompleteScenario = (scenarioCode: LearningScenarioCode) => Promise<unknown>
type FetchProgress = () => Promise<LearningScenarioProgress>

export type StoryCompletionDestination = {
  destination: string
  // 이동 직전, 그 다음 스토리가 이미 이전 세션에서 완료된 적 있는지 여부.
  // 다이얼로그(다음 스토리 진행/홈으로 가기) 표시 결정에 사용.
  nextScenarioAlreadyCompleted: boolean
}

function getFallbackNextStoryDestination(scenarioCode: LearningScenarioCode) {
  if (scenarioCode === 'PET') return getStoryScenarioPath('MNIST')
  if (scenarioCode === 'MNIST') return getStoryScenarioPath('RAG')
  return '/story/ending'
}

function getNextScenarioCode(
  scenarioCode: LearningScenarioCode,
): LearningScenarioCode | null {
  if (scenarioCode === 'PET') return 'MNIST'
  if (scenarioCode === 'MNIST') return 'RAG'
  return null
}

export async function resolveStoryCompletionDestination(
  entryMode: StoryEntryMode,
  scenarioCode: LearningScenarioCode,
  completeScenario: CompleteScenario,
  fetchProgress: FetchProgress,
): Promise<StoryCompletionDestination> {
  if (entryMode === 'onboarding') {
    return { destination: '/story', nextScenarioAlreadyCompleted: false }
  }

  try {
    await completeScenario(scenarioCode)
    const progress = await fetchProgress()
    const launcherState = getStoryLauncherState(progress)

    if (scenarioCode === 'RAG') {
      return { destination: '/story/ending', nextScenarioAlreadyCompleted: false }
    }

    const nextCode = getNextScenarioCode(scenarioCode)

    const nextScenarioAlreadyCompleted = nextCode
      ? progress.scenarios.find((s) => s.scenarioCode === nextCode)?.completed === true
      : false

    const destination = nextCode
      ? getStoryScenarioPath(nextCode)
      : launcherState.scenarioCode === scenarioCode
        ? getFallbackNextStoryDestination(scenarioCode)
        : launcherState.primaryPath

    return { destination, nextScenarioAlreadyCompleted }
  } catch {
    return {
      destination: getFallbackNextStoryDestination(scenarioCode),
      nextScenarioAlreadyCompleted: false,
    }
  }
}
