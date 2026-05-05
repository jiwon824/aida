import communityCenterInsideBgSrc from '@/assets/images/story/rag/community_center_bg_inside.png'
import StoryMiniGameShell from '@/features/story/shared/components/StoryMiniGameShell'
import '@/features/story/shared/story.css'

type RagMissionFrameProps = {
  title?: string
  progressLabel?: string
  scene?: React.ReactNode
  children: React.ReactNode
  dialogue?: React.ReactNode
}

export default function RagMissionFrame({
  title,
  progressLabel,
  scene,
  children,
  dialogue,
}: RagMissionFrameProps) {
  return (
    <main className="story-page rag-page">
      <StoryMiniGameShell>
        <section className="story-scene-frame dialogue rag-mission-frame" aria-label={title}>
          <div className="story-scene-background rag-mission-background" aria-hidden="true">
            <img
              className="rag-mission-background-image"
              src={communityCenterInsideBgSrc}
              alt=""
            />
          </div>
          {(title || progressLabel) && (
            <header className="rag-mission-header">
              {title && <h1 className="rag-mission-title">{title}</h1>}
              {progressLabel && <span className="rag-mission-progress">{progressLabel}</span>}
            </header>
          )}
          {scene}
          <main className="rag-mission-main">
            {children}
          </main>
          <div className="story-scene-content">
            {dialogue}
          </div>
        </section>
      </StoryMiniGameShell>
    </main>
  )
}
