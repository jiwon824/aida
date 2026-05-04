import type { StoryScene } from '../../types'

type StoryDialogueProps = {
  scene: StoryScene
}

export default function StoryDialogue({ scene }: StoryDialogueProps) {
  return (
    <div className="story-dialogue">
      {scene.speaker ? <strong className="story-dialogue-speaker">{scene.speaker}</strong> : null}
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
