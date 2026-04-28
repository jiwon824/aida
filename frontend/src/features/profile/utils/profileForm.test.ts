import { describe, expect, it } from 'vitest'

import {
  createVisibleCharacters,
  hasProfileChanges,
  normalizeSelectedCharacterId,
  resolveCharacterImageSrc,
} from './profileForm'

describe('profileForm', () => {
  it('normalizes empty character choice to null', () => {
    expect(normalizeSelectedCharacterId(undefined)).toBeNull()
    expect(normalizeSelectedCharacterId(null)).toBeNull()
    expect(normalizeSelectedCharacterId(3)).toBe(3)
  })

  it('detects profile changes using only selected character id', () => {
    expect(hasProfileChanges(2, 2)).toBe(false)
    expect(hasProfileChanges(null, 2)).toBe(true)
  })

  it('keeps absolute and root-relative character image URLs stable', () => {
    expect(resolveCharacterImageSrc('https://example.com/bear.png')).toBe('https://example.com/bear.png')
    expect(resolveCharacterImageSrc('/images/characters/bear.png')).toBe('/images/characters/bear.png')
    expect(resolveCharacterImageSrc('images/characters/bear.png')).toBe('/images/characters/bear.png')
  })

  it('keeps the current selected character visible when the character list API has no matching item', () => {
    expect(
      createVisibleCharacters([], {
        characterId: 7,
        name: '여우',
        imageUrl: '/images/characters/fox.png',
      }),
    ).toEqual([
      {
        characterId: 7,
        code: 'selected-7',
        name: '여우',
        imageUrl: '/images/characters/fox.png',
        description: '현재 선택된 캐릭터',
      },
    ])
  })

  it('does not duplicate the current selected character when the API list already includes it', () => {
    const apiCharacter = {
      characterId: 2,
      code: 'rabbit',
      name: '토끼',
      imageUrl: '/images/characters/rabbit.png',
      description: '민첩한 친구',
    }

    expect(
      createVisibleCharacters([apiCharacter], {
        characterId: 2,
        name: '토끼',
        imageUrl: '/images/characters/rabbit.png',
      }),
    ).toEqual([apiCharacter])
  })
})
