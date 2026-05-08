import type { StoryEntryMode } from './storyCompletionAction'
import type { LearningScenarioCode } from './storyProgress'

export function getStoryScenarioPath(scenarioCode: LearningScenarioCode) {
  return scenarioCode === 'PET'
    ? '/story/pet/intro'
    : `/story/${scenarioCode.toLowerCase()}`
}

interface StoryPrototypeRedirectArgs {
  entryMode: StoryEntryMode
  requestedScenarioCode: LearningScenarioCode | null
  resolvedScenarioCode: LearningScenarioCode | null
}

export function getStoryPrototypeRedirect({
  entryMode,
  requestedScenarioCode,
  resolvedScenarioCode,
}: StoryPrototypeRedirectArgs) {
  if (entryMode !== 'authenticated') return null

  const targetScenarioCode = requestedScenarioCode ?? resolvedScenarioCode
  if (!targetScenarioCode) return null

  if (targetScenarioCode !== 'PET') return null

  return getStoryScenarioPath(targetScenarioCode)
}