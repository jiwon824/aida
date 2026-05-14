import StoryDialoguePanel from './StoryDialoguePanel'

type StoryCharacterDialogueProps = {
  characterName: string
  characterImageSrc?: string
  portraitClassName?: string
  children: React.ReactNode
  advanceDisabled?: boolean
  advanceLabel?: string
  canAdvance?: boolean
  panelClassName?: string
  onAdvance?: () => void
}

type StoryCharacterDialogueBaseProps = StoryCharacterDialogueProps & {
  position: 'left' | 'right'
}

function StoryCharacterDialogueBase({
  characterName,
  characterImageSrc,
  portraitClassName,
  children,
  advanceDisabled,
  advanceLabel,
  canAdvance,
  panelClassName,
  onAdvance,
  position,
}: StoryCharacterDialogueBaseProps) {
  const resolvedPanelClassName = [
    panelClassName,
    position === 'right' ? 'story-character-dialogue-panel-right' : null,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <StoryDialoguePanel
      advanceDisabled={advanceDisabled}
      advanceLabel={advanceLabel}
      canAdvance={canAdvance}
      className={resolvedPanelClassName || undefined}
      onAdvance={onAdvance}
    >
      <div className={`story-character-dialogue ${position}`}>
        <div
          className={portraitClassName ? `story-character-portrait ${portraitClassName}` : 'story-character-portrait'}
          aria-hidden="true"
        >
          {characterImageSrc ? <img src={characterImageSrc} alt="" /> : <span>{characterName.slice(0, 1)}</span>}
        </div>
        <div className="story-character-dialogue-body">
          <strong className="story-dialogue-speaker">{characterName}</strong>
          {children}
        </div>
      </div>
    </StoryDialoguePanel>
  )
}

export function StoryCharacterDialogueLeft(props: StoryCharacterDialogueProps) {
  return <StoryCharacterDialogueBase {...props} position="left" />
}

export function StoryCharacterDialogueRight(props: StoryCharacterDialogueProps) {
  return <StoryCharacterDialogueBase {...props} position="right" />
}
