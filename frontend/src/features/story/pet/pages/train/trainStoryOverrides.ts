import playerCurious1Src from '@/assets/sprites/characters/player/player_curious_1.png'
import playerCurious2Src from '@/assets/sprites/characters/player/player_curious_2.png'
import playerCurious3Src from '@/assets/sprites/characters/player/player_curious_3.png'
import playerCurious4Src from '@/assets/sprites/characters/player/player_curious_4.png'
import shelterBotPortraitSrc from '@/assets/images/story/pet/botwihtpet1.webp'

export type ReflectionDialogueLine = { speaker: 'bot' | 'squirrel'; text: string }

export const TRAIN1_REFLECTION_DIALOGUE: ReflectionDialogueLine[] = [
  { speaker: 'squirrel', text: '아직 많이 헷갈리는 거 같은데..' },
  { speaker: 'bot', text: '와! 20장이나 배웠어요!' },
]

export const TRAIN1_SQUIRREL_ANIMATION_FRAMES = [
  playerCurious1Src,
  playerCurious2Src,
  playerCurious3Src,
  playerCurious4Src,
]

export const TRAIN1_BOT_PORTRAIT_SRC = shelterBotPortraitSrc
