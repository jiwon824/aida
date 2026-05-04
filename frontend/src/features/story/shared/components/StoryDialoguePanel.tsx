type StoryDialoguePanelProps = {
  children: React.ReactNode
  canAdvance?: boolean
  onAdvance?: () => void
}

export default function StoryDialoguePanel({
  children,
  canAdvance = false,
  onAdvance,
}: StoryDialoguePanelProps) {
  const handleClick = () => {
    if (canAdvance) onAdvance?.()
  }

  return (
    <div
      className={`story-scene-dialogue-panel${canAdvance ? ' can-advance' : ''}`}
      onClick={handleClick}
    >
      {children}
    </div>
  )
}
