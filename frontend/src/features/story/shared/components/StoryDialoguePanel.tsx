type StoryDialoguePanelProps = {
  children: React.ReactNode
  canAdvance?: boolean
  className?: string
  advanceDisabled?: boolean
  advanceLabel?: string
  onAdvance?: () => void
}

export default function StoryDialoguePanel({
  advanceDisabled = false,
  advanceLabel,
  children,
  className,
  canAdvance = false,
  onAdvance,
}: StoryDialoguePanelProps) {
  const handleClick = () => {
    if (canAdvance) onAdvance?.()
  }

  const handleAdvanceClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation()
    if (!advanceDisabled) onAdvance?.()
  }

  return (
    <div
      className={`story-scene-dialogue-panel${className ? ` ${className}` : ''}${canAdvance ? ' can-advance' : ''}`}
      onClick={handleClick}
    >
      {children}
      {advanceLabel ? (
        <div className="story-actions">
          <button
            className="story-text-action"
            type="button"
            onClick={handleAdvanceClick}
            disabled={advanceDisabled}
          >
            {advanceLabel}
          </button>
        </div>
      ) : null}
    </div>
  )
}
