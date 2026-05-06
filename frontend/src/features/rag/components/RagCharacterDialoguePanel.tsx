import aiIdleSrc from '@/assets/sprites/characters/ai/ai-idle-1.webp'
import officeAiSrc from '@/assets/sprites/characters/bot/rag/community_center_bot_pixel_obj1.webp'
import hohoIdleSrc from '@/assets/sprites/characters/hoho/hoho-idle-1.webp'
import tempUserSrc from '@/assets/sprites/characters/temp_user.webp'
import {
  StoryCharacterDialogueLeft,
  StoryCharacterDialogueRight,
} from '@/features/story/shared/components/StoryCharacterDialogue'
import { getRagCharacterImage } from '../data/ragCharacterImages'

type RagDialogueSpeaker = 'player' | 'hoho' | 'ai' | 'office-ai' | 'cappy'

type RagCharacterDialoguePanelProps = {
  speaker: RagDialogueSpeaker
  children: React.ReactNode
  action?: React.ReactNode
  advanceDisabled?: boolean
  advanceLabel?: string
  canAdvance?: boolean
  onAdvance?: () => void
}

const speakerConfig: Record<RagDialogueSpeaker, {
  name: string
  imageSrc: string
  position: 'left' | 'right'
}> = {
  player: {
    name: '플레이어',
    imageSrc: tempUserSrc,
    position: 'right',
  },
  hoho: {
    name: '호호',
    imageSrc: hohoIdleSrc,
    position: 'left',
  },
  ai: {
    name: '아이',
    imageSrc: aiIdleSrc,
    position: 'left',
  },
  'office-ai': {
    name: '사무소 AI',
    imageSrc: officeAiSrc,
    position: 'left',
  },
  cappy: {
    name: '카피',
    imageSrc: getRagCharacterImage('cappy', 'idle'),
    position: 'left',
  },
}

export default function RagCharacterDialoguePanel({
  speaker,
  children,
  action,
  advanceDisabled,
  advanceLabel,
  canAdvance,
  onAdvance,
}: RagCharacterDialoguePanelProps) {
  const config = speakerConfig[speaker]
  const Component = config.position === 'right'
    ? StoryCharacterDialogueRight
    : StoryCharacterDialogueLeft

  return (
    <Component
      characterName={config.name}
      characterImageSrc={config.imageSrc}
      advanceDisabled={advanceDisabled}
      advanceLabel={advanceLabel}
      canAdvance={canAdvance}
      onAdvance={onAdvance}
      panelClassName="rag-character-dialogue-panel"
    >
      <div className="rag-character-dialogue-content">
        <div className="rag-character-dialogue-text">{children}</div>
        {action ? <div className="rag-character-dialogue-action">{action}</div> : null}
      </div>
    </Component>
  )
}
