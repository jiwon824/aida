import { Children, cloneElement, isValidElement } from 'react'

import officeAiSrc from '@/assets/sprites/characters/portraits/community_center_bot_pixel_obj1.webp'
import hohoIdleSrc from '@/assets/sprites/characters/portraits/hoho-idle-1.webp'
import tempUserSrc from '@/assets/sprites/characters/portraits/temp_user.webp'
import {
  StoryCharacterDialogueLeft,
  StoryCharacterDialogueRight,
} from '@/features/story/shared/components/StoryCharacterDialogue'
import { useSFX } from '@/features/story/shared/hooks/useSFX'

import RagTypewriterText from './RagTypewriterText'

type RagDialogueSpeaker = 'player' | 'hoho' | 'ai' | 'office-ai' | 'cappy'

type RagCharacterDialoguePanelProps = {
  speaker: RagDialogueSpeaker
  children: React.ReactNode
  action?: React.ReactNode
  advanceDisabled?: boolean
  advanceLabel?: string
  canAdvance?: boolean
  characterImageSrc?: string
  portraitClassName?: string
  portraitBottomOffset?: string
  typewriterText?: string
  typewriterHighlightText?: string
  typewriterHighlightClassName?: string
  typewriterSpeed?: number
  typewriterCompleteDelay?: number
  onTypewriterComplete?: () => void
  onAdvance?: () => void
}

const speakerConfig: Record<RagDialogueSpeaker, {
  name: string
  imageSrc: string
  position: 'left' | 'right'
}> = {
  player: {
    name: '나',
    imageSrc: tempUserSrc,
    position: 'right',
  },
  hoho: {
    name: '호호',
    imageSrc: hohoIdleSrc,
    position: 'left',
  },
  ai: {
    name: 'AI',
    imageSrc: officeAiSrc,
    position: 'left',
  },
  'office-ai': {
    name: '사무소 AI',
    imageSrc: officeAiSrc,
    position: 'left',
  },
  cappy: {
    name: '나',
    imageSrc: tempUserSrc,
    position: 'left',
  },
}

function renderDialogueChildren(children: React.ReactNode) {
  return Children.map(children, (child) => {
    if (!isValidElement<{ className?: string }>(child) || child.type !== 'p') {
      return child
    }

    const className = ['story-dialogue-text', child.props.className].filter(Boolean).join(' ')
    return cloneElement(child, { className })
  })
}

export default function RagCharacterDialoguePanel({
  speaker,
  children,
  action,
  advanceDisabled,
  advanceLabel,
  canAdvance,
  characterImageSrc,
  portraitClassName,
  portraitBottomOffset,
  typewriterText,
  typewriterHighlightText,
  typewriterHighlightClassName,
  typewriterSpeed,
  typewriterCompleteDelay,
  onTypewriterComplete,
  onAdvance,
}: RagCharacterDialoguePanelProps) {
  const config = speakerConfig[speaker]
  const Component = config.position === 'right'
    ? StoryCharacterDialogueRight
    : StoryCharacterDialogueLeft
  const { playSFX } = useSFX()
  const handleAdvance = onAdvance
    ? () => {
      playSFX('click', false, 0.5)
      onAdvance()
    }
    : undefined

  return (
    <Component
      characterName={config.name}
      characterImageSrc={characterImageSrc ?? config.imageSrc}
      portraitClassName={portraitClassName}
      portraitBottomOffset={portraitBottomOffset}
      advanceDisabled={advanceDisabled}
      advanceLabel={advanceLabel}
      canAdvance={canAdvance}
      onAdvance={handleAdvance}
      panelClassName={`rag-character-dialogue-panel speaker-${speaker}`}
    >
      {typewriterText ? (
        <RagTypewriterText
          text={typewriterText}
          className="story-dialogue-text"
          highlightText={typewriterHighlightText}
          highlightClassName={typewriterHighlightClassName}
          speed={typewriterSpeed}
          completeDelay={typewriterCompleteDelay}
          onComplete={onTypewriterComplete}
        />
      ) : (
        renderDialogueChildren(children)
      )}
      {action ? <div className="story-actions">{action}</div> : null}
    </Component>
  )
}
