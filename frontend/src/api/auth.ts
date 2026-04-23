export type AuthUser = {
  userId: number
  loginId: string
  nickname: string
}

export type CsrfTokenInfo = {
  headerName: string
  token: string
}

export type MeResponse = {
  authenticated: boolean
  user: AuthUser | null
}

type SignupRequest = {
  loginId: string
  nickname: string
  password: string
  passwordConfirm: string
}

export { ApiError } from '@/api/client'
import { request } from '@/api/client'

export function signup(requestBody: SignupRequest): Promise<AuthUser> {
  return request<AuthUser>('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(requestBody),
  })
}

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
