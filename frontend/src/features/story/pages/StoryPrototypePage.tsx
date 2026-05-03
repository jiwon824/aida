import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { completeLearningScenario, fetchLearningScenarioProgress } from '@/api/learningScenarios'
import AiMissionFeedback from '@/components/guide/AiMissionFeedback'
import StoryChoice from '../components/StoryChoice'
import StoryDialogue from '../components/StoryDialogue'
import StoryDialoguePanel from '../components/StoryDialoguePanel'
import StoryMiniGameShell from '../components/StoryMiniGameShell'
import StorySceneFrame from '../components/StorySceneFrame'
import { getInitialStoryScene, getNextSceneId, getStoryScene } from '../data/ch01Story'
import { type StoryEntryMode } from '../utils/storyCompletionAction'
import { resolveStoryCompletionDestination } from '../utils/storyCompletionDestination'
import { resolveStoryScenario } from '../utils/storyScenario'
import type { LearningScenarioCode } from '../utils/storyProgress'

import './story.css'

type StoryPrototypePageProps = {
  entryMode?: StoryEntryMode
}

export default function StoryPrototypePage({
  entryMode = 'authenticated',
}: StoryPrototypePageProps) {
  const navigate = useNavigate()
  const [scenarioCode, setScenarioCode] = useState<LearningScenarioCode>('PET')
  const [loadingScenario, setLoadingScenario] = useState(entryMode === 'authenticated')
  const [savingCompletion, setSavingCompletion] = useState(false)
  const [sceneId, setSceneId] = useState(getInitialStoryScene().id)
  const [lastFeedback, setLastFeedback] = useState('')
  const scene = getStoryScene(sceneId)

  const loadScenario = useCallback(() => {
    let alive = true

    setLoadingScenario(entryMode === 'authenticated')
    void resolveStoryScenario(entryMode, fetchLearningScenarioProgress)
      .then((state) => {
        if (!alive) return

        if (state.redirectTo) {
          navigate(state.redirectTo, { replace: true })
          return
        }

        if (state.scenarioCode) {
          setScenarioCode(state.scenarioCode)
        }
      })
      .finally(() => {
        if (alive) setLoadingScenario(false)
      })

    return () => {
      alive = false
    }
  }, [entryMode, navigate])

  useEffect(() => loadScenario(), [loadScenario])

  const goNext = () => {
    const nextSceneId = getNextSceneId(scene.id)
    if (nextSceneId) setSceneId(nextSceneId)
  }

  const goBack = () => {
    if (window.history.length > 1) {
      navigate(-1)
      return
    }

    navigate('/', { replace: true })
  }

  const selectChoice = (choiceId: string) => {
    const choice = scene.choices?.find((item) => item.id === choiceId)
    const nextSceneId = getNextSceneId(scene.id, choiceId)
    if (!nextSceneId) return

    setLastFeedback(choice?.feedback ?? '')
    setSceneId(nextSceneId)
  }

  const finishStory = async () => {
    if (savingCompletion) return

    setSavingCompletion(true)
    const destination = await resolveStoryCompletionDestination(
      entryMode,
      scenarioCode,
      completeLearningScenario,
      fetchLearningScenarioProgress,
    )

    if (entryMode === 'authenticated' && destination === '/story') {
      setSceneId(getInitialStoryScene().id)
      setLastFeedback('')
      setSavingCompletion(false)
      loadScenario()
      return
    }

    navigate(destination, { replace: entryMode === 'authenticated' })
  }

  return (
    <main className="story-page">
      <StoryMiniGameShell>
        <button className="story-back-action" type="button" onClick={goBack}>
          {'< 이야기'}
        </button>
        {loadingScenario ? (
          <section className="story-scene-frame dialogue">
            <div className="story-scene-content">
              <StoryDialoguePanel>
                <p className="story-dialogue-text">이야기를 준비하고 있어요.</p>
              </StoryDialoguePanel>
            </div>
          </section>
        ) : (
          <StorySceneFrame scene={scene}>
            <StoryDialoguePanel>
              <StoryDialogue scene={scene} />
              {lastFeedback && scene.kind === 'result' ? (
                <AiMissionFeedback tone="hint" label="선택 결과">
                  {lastFeedback}
                </AiMissionFeedback>
              ) : null}
              {scene.choices ? (
                <StoryChoice choices={scene.choices} onSelect={selectChoice} />
              ) : (
                <div className="story-actions">
                  {scene.nextSceneId ? (
                    <button className="story-text-action" type="button" onClick={goNext}>
                      다음
                    </button>
                  ) : (
                    <button
                      className="story-text-action"
                      type="button"
                      onClick={finishStory}
                      disabled={savingCompletion}
                    >
                      {entryMode === 'onboarding' ? '마을 이름 만들기' : '이야기 마치기'}
                    </button>
                  )}
                </div>
              )}
            </StoryDialoguePanel>
          </StorySceneFrame>
        )}
      </StoryMiniGameShell>
    </main>
  )
}
