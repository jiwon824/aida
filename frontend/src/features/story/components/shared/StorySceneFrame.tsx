import type { StoryScene } from '../../types'

type StorySceneFrameProps = {
  scene: StoryScene
  children: React.ReactNode
}

export default function StorySceneFrame({ scene, children }: StorySceneFrameProps) {
  return (
    <section className={`story-scene-frame ${scene.kind}`}>
      <div className="story-scene-background" aria-hidden="true">
        <div className="story-scene-visual">
          <div className="story-data-card cat" />
          <div className="story-data-card dog" />
          <div className="story-ai-core">AI</div>
        </div>
      </div>
      <div className="story-scene-content">
        {children}
      </div>
    </section>
  )
}
