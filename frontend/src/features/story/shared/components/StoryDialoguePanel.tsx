type StoryDialoguePanelProps = {
  children: React.ReactNode
}

export default function StoryDialoguePanel({ children }: StoryDialoguePanelProps) {
  return (
    <div className="story-scene-dialogue-panel">
      {children}
    </div>
  )
}
