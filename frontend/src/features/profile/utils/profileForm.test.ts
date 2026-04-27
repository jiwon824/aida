import { describe, expect, it } from 'vitest'

import {
  createVisibleCharacters,
  getNicknameValidationMessage,
  hasProfileChanges,
  normalizeSelectedCharacterId,
  resolveCharacterImageSrc,
} from './profileForm'

describe('profileForm', () => {
  it('validates nickname length after trimming whitespace', () => {
    expect(getNicknameValidationMessage(' a ')).toBe('닉네임은 2자 이상 20자 이하로 입력해 주세요.')
    expect(getNicknameValidationMessage('  농장친구  ')).toBeNull()
    expect(getNicknameValidationMessage('가'.repeat(21))).toBe('닉네임은 2자 이상 20자 이하로 입력해 주세요.')
  })

  it('normalizes empty character choice to null', () => {
    expect(normalizeSelectedCharacterId(undefined)).toBeNull()
    expect(normalizeSelectedCharacterId(null)).toBeNull()
    expect(normalizeSelectedCharacterId(3)).toBe(3)
  })

  it('detects profile changes using trimmed nickname and character id', () => {
    expect(hasProfileChanges(' testuser ', 'testuser', 2, 2)).toBe(false)
    expect(hasProfileChanges('newname', 'testuser', 2, 2)).toBe(true)
    expect(hasProfileChanges('testuser', 'testuser', null, 2)).toBe(true)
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
      description: '호기심 친구',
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