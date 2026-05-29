import type { StoryScene } from '../../types'
import { loadStoryProfileDraft } from '../../utils/storyProfileDraft'

type StoryDialogueProps = {
  scene: StoryScene
  showSpeaker?: boolean
}

const NARRATION_SPEAKER = '내레이션'

const PLAYER_SPEAKER = '플레이어'

function formatNarrationBody(body: string) {
  const trimmed = body.trim()
  if (trimmed.startsWith('(') && trimmed.endsWith(')')) return trimmed
  return `(${trimmed})`
}

export default function StoryDialogue({ scene, showSpeaker = true }: StoryDialogueProps) {
  const isNarration = scene.speaker === NARRATION_SPEAKER
  const shouldShowSpeaker = showSpeaker && Boolean(scene.speaker) && !isNarration
  const speakerText = scene.speaker === PLAYER_SPEAKER ? loadStoryProfileDraft().nickname : scene.speaker
  const bodyText = isNarration ? formatNarrationBody(scene.body) : scene.body

  return (
    <div className={`story-dialogue${isNarration ? ' is-narration' : ''}`}>
      {shouldShowSpeaker ? <strong className="story-dialogue-speaker">{speakerText}</strong> : null}
      <p className="story-dialogue-text">{bodyText}</p>
      {scene.mission ? (
        <div className="story-mission-note">
          <strong>이번 장면에서 해볼 일</strong>
          <p>{scene.mission}</p>
        </div>
      ) : null}
    </div>
  )
}
