import { useEffect, useState, type ReactNode } from 'react'

import communityCenterBgSrc from '@/assets/images/story/rag/community_center_bg_bigger.webp'
import StoryMiniGameShell from '@/features/story/shared/components/StoryMiniGameShell'
import '@/features/story/shared/story.css'

const RAG_STAGE_WIDTH = 1280
const RAG_STAGE_HEIGHT = 800

type RagMissionFrameProps = {
  title?: string
  progressLabel?: string
  world?: ReactNode
  scene?: ReactNode
  children: ReactNode
  dialogue?: ReactNode
  mainClassName?: string
}

// eslint-disable-next-line react-refresh/only-export-components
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
  world,
  scene,
  children,
  dialogue,
  mainClassName,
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
          <div className="story-scene-background rag-mission-background rag-background-layer" aria-hidden="true">
            <img
              className="rag-mission-background-image"
              src={communityCenterBgSrc}
              alt=""
            />
          </div>
          {world ? <div className="rag-world-layer">{world}</div> : null}
          <div className="story-scene-frame rag-main-frame-layer" aria-hidden="true" />
          <section
            className="story-scene-frame rag-mission-frame rag-stage-fixed rag-ratio-stage"
            aria-label={title}
            style={{ transform: `translate(-50%, -50%) scale(${scale})` }}
          >
            {scene}
            <main className={mainClassName ? `rag-mission-main ${mainClassName}` : 'rag-mission-main'}>
              {children}
            </main>
          </section>
          <div className="story-scene-content rag-dialogue-layer">
            {dialogue}
          </div>
        </div>
      </StoryMiniGameShell>
    </main>
  )
}
