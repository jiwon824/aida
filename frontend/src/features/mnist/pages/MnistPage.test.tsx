import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import MnistPage from './MnistPage'

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: null,
  }),
}))

const EXPERIENCE_LABEL = '우체국 숫자 카드 체험'

describe('MnistPage', () => {
  it('renders the story MNIST experience when opened from story', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/mnist?fromStory=1']}>
        <MnistPage />
      </MemoryRouter>,
    )

    expect(html).toContain('mnist-story-experience')
    expect(html).toContain(EXPERIENCE_LABEL)
    expect(html).not.toContain('mnist-mode-panel')
  })

  it('keeps story dialogue out of the MNIST interaction surface', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/mnist?fromStory=1']}>
        <MnistPage />
      </MemoryRouter>,
    )

    expect(html).toContain('mnist-story-pad')
    expect(html).toContain('mnist-story-action')
    expect(html).not.toContain('mnist-story-mission')
    expect(html).not.toContain('mnist-story-bubble')
    expect(html).not.toContain('mnist-story-speaker')
  })

  it('keeps scripted final test predictions only on story-backed MNIST experiences', () => {
    const source = readFileSync(resolve(__dirname, './MnistPage.tsx'), 'utf8')
    const fromStoryRoute = source.slice(
      source.indexOf('function MnistStoryPage'),
      source.indexOf('function MnistLearningPage'),
    )
    const storyTrainingRoute = source.slice(
      source.indexOf('if (currentMode === "tutorial" && currentStage === "train-round1")'),
      source.indexOf('return (', source.indexOf('if (currentMode === "tutorial" && currentStage === "train-round1")')) + 4000,
    )
    const storyCollectionRoute = source.slice(
      source.indexOf('if (useStoryCollection)'),
      source.indexOf('const handleCollect = async'),
    )
    const nonStoryCollectRoute = source.slice(
      source.indexOf('return (', source.indexOf('const handleCollect = async')),
      source.indexOf('function renderTrainScreen'),
    )

    expect(fromStoryRoute).toContain('scriptFinalTestPredictions')
    expect(fromStoryRoute).toContain('displayVariant="story"')
    expect(storyTrainingRoute).not.toContain('scriptFinalTestPredictions')
    expect(storyTrainingRoute).not.toContain('showFinalTestTemplateDigit={false}')
    expect(storyTrainingRoute).toContain('displayVariant="story"')
    expect(storyCollectionRoute).toContain('displayVariant="story"')
    expect(storyCollectionRoute).not.toContain('scriptFinalTestPredictions')
    expect(nonStoryCollectRoute).not.toContain('scriptFinalTestPredictions')
    expect(nonStoryCollectRoute).not.toContain('displayVariant="story"')
  })

  it('starts independent AI training without the simulated experience choice', () => {
    const source = readFileSync(resolve(__dirname, './MnistPage.tsx'), 'utf8')

    expect(source).toContain('onStartChallenge={startTrainingEntry}')
    expect(source).not.toContain('"training-entry-choice"')
    expect(source).not.toContain('startExperienceChallenge')
    expect(source).not.toContain('simulateTraining={isExperienceChallenge}')
    expect(source).not.toContain('allowCompleteAnytime={isExperienceChallenge}')
    expect(source).not.toContain('useDefaultModel={isExperienceChallenge}')
  })

  it('delegates narrow viewport blocking to the app-level gate so MNIST state stays mounted', () => {
    const source = readFileSync(resolve(__dirname, './MnistPage.tsx'), 'utf8')

    expect(source).not.toContain('useMnistViewportBlocker')
    expect(source).not.toContain('mnist-viewport-blocker')
  })

  it('keeps the MNIST page home button as a direct HOME navigation action', () => {
    const source = readFileSync(resolve(__dirname, './MnistPage.tsx'), 'utf8')

    expect(source).toContain('className="experience-home-button"')
    expect(source).toContain('onClick={() => navigate("/home")}')
    expect(source).toContain('홈으로')
    expect(source).not.toContain('navigate(showModeSelect ? "/home" : "/mnist")')
  })
})
