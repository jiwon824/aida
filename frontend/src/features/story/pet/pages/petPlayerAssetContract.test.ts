import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const PET_PLAYER_ASSET_FILES = [
  resolve(__dirname, 'intro/PetIntroPage.tsx'),
  resolve(__dirname, 'intro/PetTrainReadyPage.tsx'),
  resolve(__dirname, 'discovery/PetDiscoveryPage.tsx'),
  resolve(__dirname, 'complete/PetCompletePage.tsx'),
]

describe('pet player asset contract', () => {
  it('uses PlayerSrc bound to the checked-in player idle asset across the pet story route pages', () => {
    for (const filePath of PET_PLAYER_ASSET_FILES) {
      const source = readFileSync(filePath, 'utf8')

      expect(source).toContain('import PlayerSrc from "@/assets/sprites/characters/player/player_idle_1.webp";')
      expect(source).toContain('import playerPortraitSrc from "@/assets/sprites/characters/portraits/player_portrait.webp";')
      expect(source).toContain('return playerPortraitSrc;')
      expect(source).not.toContain('tempUserSrc')
      expect(source).not.toContain('temp_user.webp')
    }
  })
})
