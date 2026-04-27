import { request } from '@/api/client'

export type SelectedCharacter = {
  characterId: number
  name: string
  imageUrl: string
}

export type CharacterSummary = SelectedCharacter & {
  code: string
  description: string | null
}

export type CharacterListResponse = {
  characters: CharacterSummary[]
}

export type MyProfile = {
  userId: number
  loginId: string
  nickname: string
  selectedCharacter: SelectedCharacter | null
  createdAt: string
}

export type UpdateMyProfileRequest = {
  nickname: string
  selectedCharacterId: number | null
}

export type UpdateMyProfileResponse = {
  userId: number
  nickname: string
  selectedCharacter: SelectedCharacter | null
}

export function fetchCharacters(): Promise<CharacterListResponse> {
  return request<CharacterListResponse>('/characters', {
    method: 'GET',
  })
}

export function fetchMyProfile(): Promise<MyProfile> {
  return request<MyProfile>('/users/me', {
    method: 'GET',
  })
}

export function updateMyProfile(requestBody: UpdateMyProfileRequest): Promise<UpdateMyProfileResponse> {
  return request<UpdateMyProfileResponse>('/users/me', {
    method: 'PATCH',
    body: JSON.stringify(requestBody),
  })
}