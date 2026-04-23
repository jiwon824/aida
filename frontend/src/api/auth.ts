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

type ApiResponse<T> = {
  status: number
  message: string
  data: T | null
}

type SignupRequest = {
  loginId: string
  nickname: string
  password: string
  passwordConfirm: string
}

let csrfTokenInfo: CsrfTokenInfo | null = null

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

function isMutationMethod(method: string | undefined) {
  if (!method) return false
  return ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method.toUpperCase())
}

export async function fetchCsrfToken(force = false): Promise<CsrfTokenInfo> {
  if (!force && csrfTokenInfo) {
    return csrfTokenInfo
  }

  const res = await fetch('/api/auth/csrf', {
    method: 'GET',
    credentials: 'include',
  })

  const body = (await res.json()) as ApiResponse<CsrfTokenInfo>
  if (!res.ok || !body.data) {
    throw new ApiError(res.status, body.message ?? 'CSRF 토큰 발급에 실패했습니다.')
  }

  csrfTokenInfo = body.data
  return body.data
}

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const method = init.method?.toUpperCase()
  let headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(init.headers ?? {}),
  }

  if (isMutationMethod(method)) {
    const csrf = await fetchCsrfToken()
    headers = {
      ...headers,
      [csrf.headerName]: csrf.token,
    }
  }

  const res = await fetch(path, {
    ...init,
    credentials: 'include',
    headers,
  })
  const body = (await res.json()) as ApiResponse<T>
  if (!res.ok) {
    throw new ApiError(res.status, body.message ?? '요청에 실패했습니다.')
  }
  return body.data as T
}

export function signup(payload: SignupRequest): Promise<AuthUser> {
  return request<AuthUser>('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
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
