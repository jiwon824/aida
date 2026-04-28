import { beforeEach, describe, expect, it, vi } from 'vitest'

import { request } from '@/api/client'

import {
  fetchCharacters,
  fetchMyProfile,
  updateMyProfile,
  type CharacterListResponse,
  type MyProfile,
  type UpdateMyProfileResponse,
} from './user'

vi.mock('@/api/client', () => ({
  request: vi.fn(),
}))

const requestMock = vi.mocked(request)

describe('user api', () => {
  beforeEach(() => {
    requestMock.mockReset()
  })

  it('loads my profile through GET /users/me', async () => {
    const profile: MyProfile = {
      userId: 1,
      nickname: '농장친구',
      selectedCharacter: null,
      createdAt: '2026-04-20T09:00:00',
    }

    requestMock.mockResolvedValueOnce(profile)

    await expect(fetchMyProfile()).resolves.toBe(profile)
    expect(requestMock).toHaveBeenCalledWith('/users/me', {
      method: 'GET',
    })
  })

  it('updates my profile through PATCH /users/me with the selected character id only', async () => {
    const requestBody = {
      selectedCharacterId: 2,
    }
    const response: UpdateMyProfileResponse = {
      userId: 1,
      nickname: '토끼친구',
      selectedCharacter: {
        characterId: 2,
        name: '토끼',
        imageUrl: '/images/characters/rabbit.png',
      },
    }

    requestMock.mockResolvedValueOnce(response)

    await expect(updateMyProfile(requestBody)).resolves.toBe(response)
    expect(requestMock).toHaveBeenCalledWith('/users/me', {
      method: 'PATCH',
      body: JSON.stringify(requestBody),
    })
  })

  it('loads selectable characters through GET /characters', async () => {
    const response: CharacterListResponse = {
      characters: [
        {
          characterId: 2,
          code: 'rabbit',
          name: '토끼',
          imageUrl: '/images/characters/rabbit.png',
          description: '민첩한 친구',
        },
      ],
    }

    requestMock.mockResolvedValueOnce(response)

    await expect(fetchCharacters()).resolves.toBe(response)
    expect(requestMock).toHaveBeenCalledWith('/characters', {
      method: 'GET',
    })
  })
})
