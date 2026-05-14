import playerCurious1Src from '@/assets/sprites/characters/portraits/player_curious_1.webp'
import playerCurious2Src from '@/assets/sprites/characters/portraits/player_curious_2.webp'
import playerCurious3Src from '@/assets/sprites/characters/portraits/player_curious_3.webp'
import playerCurious4Src from '@/assets/sprites/characters/portraits/player_curious_4.webp'
import playerClap1Src from '@/assets/sprites/characters/portraits/player_clap_1.webp'
import playerClap2Src from '@/assets/sprites/characters/portraits/player_clap_2.webp'
import playerClap3Src from '@/assets/sprites/characters/portraits/player_clap_3.webp'
import playerClap4Src from '@/assets/sprites/characters/portraits/player_clap_4.webp'
import shelterBotPortraitSrc from '@/assets/sprites/characters/portraits/botwihtpet1.webp'

export type ReflectionDialogueLine = { speaker: 'bot' | 'squirrel'; text: string }

export const TRAIN1_REFLECTION_DIALOGUE: ReflectionDialogueLine[] = [
  { speaker: 'bot', text: '와! 20장이나 배웠어요!' },
  { speaker: 'squirrel', text: '아직 많이 헷갈리는 거 같은데..' },
]

export const TRAIN2_REFLECTION_DIALOGUE: ReflectionDialogueLine[] = [
  { speaker: 'squirrel', text: '우와! 아까보다 훨씬 잘 맞힌다!' },
  { speaker: 'bot', text: '강아지와 고양이도 모습이 정말 다양하네요!' },
]

export const TRAIN1_SQUIRREL_ANIMATION_FRAMES = [
  playerCurious1Src,
  playerCurious2Src,
  playerCurious3Src,
  playerCurious4Src,
]

export const TRAIN2_SQUIRREL_ANIMATION_FRAMES = [
  playerClap1Src,
  playerClap2Src,
  playerClap3Src,
  playerClap4Src,
]

export const TRAIN1_BOT_PORTRAIT_SRC = shelterBotPortraitSrc
