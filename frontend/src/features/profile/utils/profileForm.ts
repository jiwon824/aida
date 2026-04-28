import type { CharacterSummary, SelectedCharacter } from '@/api/user'

export function normalizeSelectedCharacterId(characterId: number | null | undefined) {
  return characterId ?? null
}

export function hasProfileChanges(
  nextCharacterId: number | null | undefined,
  currentCharacterId: number | null | undefined,
) {
  return normalizeSelectedCharacterId(nextCharacterId) !== normalizeSelectedCharacterId(currentCharacterId)
}

export function resolveCharacterImageSrc(imageUrl: string) {
  if (imageUrl.startsWith('http') || imageUrl.startsWith('/')) {
    return imageUrl
  }

  return `/${imageUrl}`
}

export function toCharacterSummary(character: SelectedCharacter): CharacterSummary {
  return {
    ...character,
    code: `selected-${character.characterId}`,
    description: '현재 선택된 캐릭터',
  }
}

export function createVisibleCharacters(
  characters: CharacterSummary[],
  currentCharacter: SelectedCharacter | null | undefined,
) {
  const list = [...characters]

  if (currentCharacter && !list.some((character) => character.characterId === currentCharacter.characterId)) {
    list.unshift(toCharacterSummary(currentCharacter))
  }

  return list
}
