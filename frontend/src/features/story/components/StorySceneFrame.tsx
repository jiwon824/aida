import type { StoryScene } from '../types'

type StorySceneFrameProps = {
  scene: StoryScene
  children: React.ReactNode
}

export default function StorySceneFrame({ scene, children }: StorySceneFrameProps) {
  return (
    <section className={`story-scene-frame ${scene.kind}`}>
      <div className="story-scene-head">
        <span>{scene.chapter}</span>
        <h1>{scene.title}</h1>
      </div>
      <div className="story-scene-visual" aria-hidden="true">
        <div className="story-data-card cat">고양이</div>
        <div className="story-data-card dog">강아지</div>
        <div className="story-ai-core">AI</div>
      </div>
      {children}
    </section>
  )
}
