import { beforeEach, describe, expect, it, vi } from 'vitest'

import { request } from '@/api/client'

import {
  fetchMe,
  checkNicknameAvailability,
  login,
  logout,
  signup,
  type AuthMeResponse,
  type AuthUser,
} from './auth'

vi.mock('@/api/client', () => ({
  request: vi.fn(),
}))

const requestMock = vi.mocked(request)

describe('auth api', () => {
  beforeEach(() => {
    requestMock.mockReset()
  })

  it('signs up through POST /auth/signup with nickname pin and character id', async () => {
    const response: AuthUser = {
      userId: 1,
      nickname: '예지',
      selectedCharacter: {
        characterId: 2,
        name: '토끼',
        imageUrl: '/images/characters/rabbit.png',
      },
    }

    const requestBody = {
      nickname: '예지',
      password: '1234',
      passwordConfirm: '1234',
      selectedCharacterId: 2,
    }

    requestMock.mockResolvedValueOnce(response)

    await expect(signup(requestBody)).resolves.toBe(response)
    expect(requestMock).toHaveBeenCalledWith('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(requestBody),
    })
  })

  it('logs in through POST /auth/login with nickname and pin', async () => {
    const response: AuthUser = {
      userId: 1,
      nickname: '예지',
      selectedCharacter: {
        characterId: 2,
        name: '토끼',
        imageUrl: '/images/characters/rabbit.png',
      },
    }

    requestMock.mockResolvedValueOnce(response)

    await expect(login('예지', '1234')).resolves.toBe(response)
    expect(requestMock).toHaveBeenCalledWith('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ nickname: '예지', password: '1234' }),
    })
  })

  it('checks nickname availability through GET /auth/nickname/available', async () => {
    const response = {
      nickname: 'tester',
      available: true,
    }

    requestMock.mockResolvedValueOnce(response)

    await expect(checkNicknameAvailability('tester')).resolves.toBe(response)
    expect(requestMock).toHaveBeenCalledWith('/auth/nickname/available?nickname=tester', {
      method: 'GET',
    })
  })

  it('loads session state through GET /auth/me', async () => {
    const response: AuthMeResponse = {
      authenticated: true,
      user: {
        userId: 1,
        nickname: '예지',
        selectedCharacter: {
          characterId: 2,
          name: '토끼',
          imageUrl: '/images/characters/rabbit.png',
        },
      },
    }

    requestMock.mockResolvedValueOnce(response)

    await expect(fetchMe()).resolves.toBe(response)
    expect(requestMock).toHaveBeenCalledWith('/auth/me', {
      method: 'GET',
    })
  })

  it('logs out through POST /auth/logout', async () => {
    const response = { loggedOut: true }

    requestMock.mockResolvedValueOnce(response)

    await expect(logout()).resolves.toBe(response)
    expect(requestMock).toHaveBeenCalledWith('/auth/logout', {
      method: 'POST',
    })
  })
})
