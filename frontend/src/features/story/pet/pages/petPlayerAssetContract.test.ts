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
  it('resolves the player image through the selected character asset helper across pet story route pages', () => {
    for (const filePath of PET_PLAYER_ASSET_FILES) {
      const source = readFileSync(filePath, 'utf8')

      expect(source).toContain('getPlayerCharacterAssets')
      expect(source).toContain('user?.selectedCharacter?.characterId')
      expect(source).toContain('playerAssets.idlePortrait')
      expect(source).not.toContain('tempUserSrc')
      expect(source).not.toContain('temp_user.webp')
    }
  })
})
