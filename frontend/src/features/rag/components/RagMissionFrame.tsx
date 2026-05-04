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
    <section className="rag-mission-frame" aria-label={title}>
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
      {dialogue}
    </section>
  )
}
