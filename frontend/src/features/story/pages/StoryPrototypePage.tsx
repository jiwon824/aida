import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import AiMissionFeedback from '@/components/guide/AiMissionFeedback'
import StoryChoice from '../components/StoryChoice'
import StoryDialogue from '../components/StoryDialogue'
import StoryMiniGameShell from '../components/StoryMiniGameShell'
import StorySceneFrame from '../components/StorySceneFrame'
import { CH01_SCENES, getInitialStoryScene, getNextSceneId, getStoryScene } from '../data/ch01Story'

import './story.css'

export default function StoryPrototypePage() {
  const navigate = useNavigate()
  const [sceneId, setSceneId] = useState(getInitialStoryScene().id)
  const [lastFeedback, setLastFeedback] = useState('')
  const scene = getStoryScene(sceneId)
  const currentIndex = CH01_SCENES.findIndex((item) => item.id === scene.id) + 1

  const goNext = () => {
    const nextSceneId = getNextSceneId(scene.id)
    if (nextSceneId) setSceneId(nextSceneId)
  }

  const selectChoice = (choiceId: string) => {
    const choice = scene.choices?.find((item) => item.id === choiceId)
    const nextSceneId = getNextSceneId(scene.id, choiceId)
    if (!nextSceneId) return

    setLastFeedback(choice?.feedback ?? '')
    setSceneId(nextSceneId)
  }

  return (
    <main className="story-page">
      <StoryMiniGameShell progressLabel={`CH01 ${currentIndex}/${CH01_SCENES.length}`}>
        <StorySceneFrame scene={scene}>
          <StoryDialogue scene={scene} />
          {lastFeedback && scene.kind === 'result' ? (
            <AiMissionFeedback tone="hint" label="선택 피드백">
              {lastFeedback}
            </AiMissionFeedback>
          ) : null}
          {scene.choices ? (
            <StoryChoice choices={scene.choices} onSelect={selectChoice} />
          ) : (
            <div className="story-actions">
              <button className="btn-cancel" type="button" onClick={() => navigate('/home')}>
                홈으로
              </button>
              {scene.nextSceneId ? (
                <button className="btn-confirm blue" type="button" onClick={goNext}>
                  다음
                </button>
              ) : (
                <button className="btn-confirm amber" type="button" onClick={() => navigate('/pet')}>
                  고급 실험으로
                </button>
              )}
            </div>
          )}
        </StorySceneFrame>
      </StoryMiniGameShell>
    </main>
  )
}
