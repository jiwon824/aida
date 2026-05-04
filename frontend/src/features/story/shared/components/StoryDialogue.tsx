import type { StoryScene } from '../../types'

type StoryDialogueProps = {
  scene: StoryScene
  showSpeaker?: boolean
}

export default function StoryDialogue({ scene, showSpeaker = true }: StoryDialogueProps) {
  return (
    <div className="story-dialogue">
      {showSpeaker && scene.speaker ? <strong className="story-dialogue-speaker">{scene.speaker}</strong> : null}
      <p className="story-dialogue-text">{scene.body}</p>
      {scene.mission ? (
        <div className="story-mission-note">
          <strong>이번 장면에서 해볼 일</strong>
          <p>{scene.mission}</p>
        </div>
      ) : null}
    </div>
  )
}
