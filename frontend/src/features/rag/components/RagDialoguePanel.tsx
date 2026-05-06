type RagDialoguePanelProps = {
  speaker?: string
  children: React.ReactNode
  action?: React.ReactNode
}

export default function RagDialoguePanel({ speaker, children, action }: RagDialoguePanelProps) {
  return (
    <aside className="story-scene-dialogue-panel rag-dialogue-panel" aria-live="polite">
      <div className="rag-dialogue-content">
        {speaker && <strong className="rag-dialogue-speaker">{speaker}</strong>}
        <div className="rag-dialogue-text">
          {children}
        </div>
      </div>
      {action && <div className="rag-dialogue-action">{action}</div>}
    </aside>
  )
}
