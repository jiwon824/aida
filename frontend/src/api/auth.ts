export type AuthUser = {
  userId: number
  loginId: string
  nickname: string
}

export type MeResponse = {
  authenticated: boolean
  user: AuthUser | null
}

type ApiResponse<T> = {
  status: number
  message: string
  data: T | null
}

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  })
  const body = (await res.json()) as ApiResponse<T>
  if (!res.ok) {
    throw new ApiError(res.status, body.message ?? '요청에 실패했습니다.')
  }
  return body.data as T
}

export function login(loginId: string, password: string): Promise<AuthUser> {
  return request<AuthUser>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ loginId, password }),
  })
}

export function logout(): Promise<{ loggedOut: boolean }> {
  return request<{ loggedOut: boolean }>('/api/auth/logout', {
    method: 'POST',
  })
}

export function fetchMe(): Promise<MeResponse> {
  return request<MeResponse>('/api/auth/me', {
    method: 'GET',
  })
}
