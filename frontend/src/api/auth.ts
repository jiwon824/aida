import type { SelectedCharacter } from '@/api/user'

export type AuthUser = {
  userId: number
  nickname: string
  selectedCharacter: SelectedCharacter | null
}

export type CsrfTokenInfo = {
  headerName: string
  token: string
}

export type AuthMeResponse = {
  authenticated: boolean
  user: AuthUser | null
}

export type NicknameAvailability = {
  nickname: string
  available: boolean
}

type SignupRequest = {
  nickname: string
  password: string
  passwordConfirm: string
  selectedCharacterId: number
}

export { ApiError } from '@/api/client'
import { request } from '@/api/client'

export function signup(requestBody: SignupRequest): Promise<AuthUser> {
  return request<AuthUser>('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(requestBody),
  })
}

export function checkNicknameAvailability(nickname: string): Promise<NicknameAvailability> {
  const query = new URLSearchParams({ nickname })
  return request<NicknameAvailability>(`/auth/nickname/available?${query.toString()}`, {
    method: 'GET',
  })
}

export function login(nickname: string, password: string): Promise<AuthUser> {
  return request<AuthUser>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ nickname, password }),
  })
}

export function logout(): Promise<{ loggedOut: boolean }> {
  return request<{ loggedOut: boolean }>('/auth/logout', {
    method: 'POST',
  })
}

export function fetchMe(): Promise<AuthMeResponse> {
  return request<AuthMeResponse>('/auth/me', {
    method: 'GET',
  })
}
