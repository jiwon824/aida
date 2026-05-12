import type { LearningScenarioCode } from './storyProgress'

export type StorySkipSource = LearningScenarioCode | 'onboarding'
type CompleteScenario = (scenarioCode: LearningScenarioCode) => Promise<unknown>

export function getStorySkipDestination(source: StorySkipSource) {
  if (source === 'onboarding') return '/story/pet/intro'
  if (source === 'PET') return '/story/mnist'
  if (source === 'MNIST') return '/story/rag'
  return '/story/ending'
}

export async function resolveStorySkipDestination(
  source: StorySkipSource,
  completeScenario: CompleteScenario,
) {
  if (source !== 'onboarding') {
    try {
      await completeScenario(source)
    } catch {
      // Skip remains a deterministic escape hatch even if progress saving fails.
    }
  }

  return getStorySkipDestination(source)
}
