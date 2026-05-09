import { useEffect, useState, type ReactNode } from 'react'

import communityCenterBgSrc from '@/assets/images/story/rag/community_center_bg_bigger.webp'
import StoryMiniGameShell from '@/features/story/shared/components/StoryMiniGameShell'
import '@/features/story/shared/story.css'

const RAG_STAGE_WIDTH = 1280
const RAG_STAGE_HEIGHT = 800

type RagMissionFrameProps = {
  title?: string
  progressLabel?: string
  scene?: ReactNode
  children: ReactNode
  dialogue?: ReactNode
}

export function calculateRagStageScale(width: number, height: number) {
  const scale = Math.min(
    width / RAG_STAGE_WIDTH,
    height / RAG_STAGE_HEIGHT,
  )

  return Math.max(0.1, scale)
}

function getRagStageScale() {
  if (typeof window === 'undefined') return 1

  return calculateRagStageScale(window.innerWidth, window.innerHeight)
}

export default function RagMissionFrame({
  title,
  progressLabel,
  scene,
  children,
  dialogue,
}: RagMissionFrameProps) {
  const [scale, setScale] = useState(getRagStageScale)

  useEffect(() => {
    const onResize = () => setScale(getRagStageScale())

    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return (
    <main className="story-page rag-page">
      <StoryMiniGameShell>
        <div className="rag-stage-viewport">
          <section
            className="story-scene-frame dialogue rag-mission-frame rag-stage-fixed"
            aria-label={title}
            style={{ transform: `translate(-50%, -50%) scale(${scale})` }}
          >
            <div className="story-scene-background rag-mission-background" aria-hidden="true">
              <img
                className="rag-mission-background-image"
                src={communityCenterBgSrc}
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
        </div>
      </StoryMiniGameShell>
    </main>
  )
}
