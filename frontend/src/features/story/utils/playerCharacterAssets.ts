import player1CuriousFrame1Src from '@/assets/sprites/characters/player/player_curious_1.webp'
import player1CuriousFrame2Src from '@/assets/sprites/characters/player/player_curious_2.webp'
import player1CuriousFrame3Src from '@/assets/sprites/characters/player/player_curious_3.webp'
import player1CuriousFrame4Src from '@/assets/sprites/characters/player/player_curious_4.webp'
import player1ClapFrame1Src from '@/assets/sprites/characters/player/player_clap_1.webp'
import player1ClapFrame2Src from '@/assets/sprites/characters/player/player_clap_2.webp'
import player1ClapFrame3Src from '@/assets/sprites/characters/player/player_clap_3.webp'
import player1ClapFrame4Src from '@/assets/sprites/characters/player/player_clap_4.webp'
import player1IdleFrame1Src from '@/assets/sprites/characters/player/player_idle_1.webp'
import player1IdleFrame2Src from '@/assets/sprites/characters/player/player_idle_2.webp'
import player1IdleFrame3Src from '@/assets/sprites/characters/player/player_idle_3.webp'
import player1IdleFrame4Src from '@/assets/sprites/characters/player/player_idle_4.webp'
import player2CuriousFrame1Src from '@/assets/sprites/characters/player2/player_curious_1.webp'
import player2CuriousFrame2Src from '@/assets/sprites/characters/player2/player_curious_2.webp'
import player2CuriousFrame3Src from '@/assets/sprites/characters/player2/player_curious_3.webp'
import player2CuriousFrame4Src from '@/assets/sprites/characters/player2/player_curious_4.webp'
import player2ClapFrame1Src from '@/assets/sprites/characters/player2/player_clap_1.webp'
import player2ClapFrame2Src from '@/assets/sprites/characters/player2/player_clap_2.webp'
import player2ClapFrame3Src from '@/assets/sprites/characters/player2/player_clap_3.webp'
import player2ClapFrame4Src from '@/assets/sprites/characters/player2/player_clap_4.webp'
import player2IdleFrame1Src from '@/assets/sprites/characters/player2/player_idle_1.webp'
import player2IdleFrame2Src from '@/assets/sprites/characters/player2/player_idle_2.webp'
import player2IdleFrame3Src from '@/assets/sprites/characters/player2/player_idle_3.webp'
import player2IdleFrame4Src from '@/assets/sprites/characters/player2/player_idle_4.webp'

export type PlayerCharacterId = 1 | 2

export type OnboardingPlayerAssets = {
  idleFrames: string[]
  curiousFrames: string[]
  clapFrames: string[]
  idlePortrait: string
  curiousPortrait: string
  clapPortrait: string
}

const PLAYER_1_ASSETS: OnboardingPlayerAssets = {
  idleFrames: [
    player1IdleFrame1Src,
    player1IdleFrame2Src,
    player1IdleFrame3Src,
    player1IdleFrame4Src,
  ],
  curiousFrames: [
    player1CuriousFrame1Src,
    player1CuriousFrame2Src,
    player1CuriousFrame3Src,
    player1CuriousFrame4Src,
  ],
  clapFrames: [
    player1ClapFrame1Src,
    player1ClapFrame2Src,
    player1ClapFrame3Src,
    player1ClapFrame4Src,
  ],
  idlePortrait: player1IdleFrame1Src,
  curiousPortrait: player1CuriousFrame1Src,
  clapPortrait: player1ClapFrame1Src,
}

const PLAYER_2_ASSETS: OnboardingPlayerAssets = {
  idleFrames: [
    player2IdleFrame1Src,
    player2IdleFrame2Src,
    player2IdleFrame3Src,
    player2IdleFrame4Src,
  ],
  curiousFrames: [
    player2CuriousFrame1Src,
    player2CuriousFrame2Src,
    player2CuriousFrame3Src,
    player2CuriousFrame4Src,
  ],
  clapFrames: [
    player2ClapFrame1Src,
    player2ClapFrame2Src,
    player2ClapFrame3Src,
    player2ClapFrame4Src,
  ],
  idlePortrait: player2IdleFrame1Src,
  curiousPortrait: player2CuriousFrame1Src,
  clapPortrait: player2ClapFrame1Src,
}

export const ONBOARDING_PLAYER_CHARACTER_IDS: PlayerCharacterId[] = [1, 2]

export function getPlayerCharacterAssets(characterId: number | null | undefined) {
  return characterId === 2 ? PLAYER_2_ASSETS : PLAYER_1_ASSETS
}

export function getPlayerCharacterPortraitClassName(characterId: number | null | undefined) {
  return characterId === 2 ? 'player2-dialogue-portrait' : undefined
}

export const getOnboardingPlayerAssets = getPlayerCharacterAssets
