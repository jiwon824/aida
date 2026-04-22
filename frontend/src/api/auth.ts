export type AuthUser = {
  userId: number
  loginId: string
  nickname: string
}

export type MeResponse = {
  authenticated: boolean
  user: AuthUser | null
}

export { ApiError } from '@/api/client'
import { request } from '@/api/client'

export function login(loginId: string, password: string): Promise<AuthUser> {
  return request<AuthUser>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ loginId, password }),
  })
}

export function logout(): Promise<{ loggedOut: boolean }> {
  return request<{ loggedOut: boolean }>('/auth/logout', {
    method: 'POST',
  })
}

export function fetchMe(): Promise<MeResponse> {
  return request<MeResponse>('/auth/me', {
    method: 'GET',
  })
}
