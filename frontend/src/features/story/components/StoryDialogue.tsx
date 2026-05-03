import AiGuideBubble from '@/components/guide/AiGuideBubble'
import type { StoryScene } from '../types'

type StoryDialogueProps = {
  scene: StoryScene
}

export default function StoryDialogue({ scene }: StoryDialogueProps) {
  return (
    <div className="story-dialogue">
      <AiGuideBubble
        tone={scene.kind === 'mission' ? 'mission' : 'neutral'}
        title={`${scene.speaker}의 말`}
        message={scene.body}
      />
      {scene.mission ? (
        <div className="story-mission-note">
          <strong>이번 미션</strong>
          <p>{scene.mission}</p>
        </div>
      ) : null}
    </div>
  )
}
