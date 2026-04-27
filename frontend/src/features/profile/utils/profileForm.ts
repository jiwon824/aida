import type { CharacterSummary, SelectedCharacter } from '@/api/user'

export function getNicknameValidationMessage(nickname: string) {
  const trimmedNickname = nickname.trim()

  if (trimmedNickname.length < 2 || trimmedNickname.length > 20) {
    return '닉네임은 2자 이상 20자 이하로 입력해 주세요.'
  }

  return null
}

export function normalizeSelectedCharacterId(characterId: number | null | undefined) {
  return characterId ?? null
}

export function hasProfileChanges(
  nextNickname: string,
  currentNickname: string,
  nextCharacterId: number | null | undefined,
  currentCharacterId: number | null | undefined,
) {
  return (
    nextNickname.trim() !== currentNickname ||
    normalizeSelectedCharacterId(nextCharacterId) !== normalizeSelectedCharacterId(currentCharacterId)
  )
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