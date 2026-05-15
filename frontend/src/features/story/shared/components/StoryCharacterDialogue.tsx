import type { CSSProperties } from 'react'

import StoryDialoguePanel from './StoryDialoguePanel'

type StoryCharacterDialogueProps = {
  characterName: string
  characterImageSrc?: string
  portraitClassName?: string
  portraitBottomOffset?: string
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
  portraitBottomOffset,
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
  const portraitClassNameValue = portraitClassName ? `story-character-portrait ${portraitClassName}` : 'story-character-portrait'
  const portraitStyle = portraitBottomOffset
    ? ({ '--story-character-portrait-bottom': portraitBottomOffset } as CSSProperties)
    : undefined

  return (
    <StoryDialoguePanel
      advanceDisabled={advanceDisabled}
      advanceLabel={advanceLabel}
      canAdvance={canAdvance}
      className={resolvedPanelClassName || undefined}
      onAdvance={onAdvance}
    >
      <div className={`story-character-dialogue ${position}`}>
        {characterImageSrc ? (
          <img
            className={portraitClassNameValue}
            src={characterImageSrc}
            alt=""
            aria-hidden="true"
            style={portraitStyle}
          />
        ) : (
          <span
            className={`${portraitClassNameValue} story-character-portrait-initial`}
            aria-hidden="true"
            style={portraitStyle}
          >
            {characterName.slice(0, 1)}
          </span>
        )}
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
