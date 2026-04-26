/*
 * client.ts
 * 백엔드 API 공통 호출 래퍼.
 * - 세션 쿠키 자동 전송 (credentials: 'include')
 * - 변경 요청(POST/PATCH/PUT/DELETE)에 CSRF 토큰 헤더 자동 부착
 * - ApiResponse 형식({ status, message, data }) 자동 파싱 후 data만 반환
 *
 * 사용 예:
 *   await request<{ id: number }>('/mnist/images', { method: 'POST', body: formData })
 *   await request<MyData>('/mnist/images')
 */

type ApiResponse<T> = {
  status: number
  message: string
  data: T | null
}

type CsrfResponse = {
  headerName: string
  token: string
}

const MUTATION_METHODS = new Set(['POST', 'PATCH', 'PUT', 'DELETE'])
const API_BASE_URL = '/api'

let csrfHeaderName = 'X-CSRF-TOKEN'
let csrfToken: string | null = null
let csrfRequest: Promise<string> | null = null

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

function isMutationMethod(method?: string) {
  return method !== undefined && MUTATION_METHODS.has(method.toUpperCase())
}

async function parseJson<T>(res: Response): Promise<ApiResponse<T>> {
  return (await res.json()) as ApiResponse<T>
}

// CSRF 토큰을 서버에서 가져와 메모리에 캐시
async function fetchCsrfToken() {
  const res = await fetch(`${API_BASE_URL}/auth/csrf`, {
    method: 'GET',
    credentials: 'include',
  })

  const body = await parseJson<CsrfResponse>(res)
  if (!res.ok || !body.data) {
    throw new ApiError(res.status, body.message ?? 'CSRF 토큰을 불러오지 못했습니다.')
  }

  csrfHeaderName = body.data.headerName || 'X-CSRF-TOKEN'
  csrfToken = body.data.token
  return csrfToken
}

// CSRF 토큰을 한 번만 가져와서 재사용 (동시 호출 시 단일 요청만 발생)
export async function ensureCsrfToken() {
  if (csrfToken) return csrfToken
  if (!csrfRequest) {
    csrfRequest = fetchCsrfToken().finally(() => {
      csrfRequest = null
    })
  }
  return csrfRequest
}

export async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const method = init.method?.toUpperCase() ?? 'GET'
  const headers = new Headers(init.headers)

  // FormData가 아닌 body는 자동으로 JSON Content-Type 설정
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  // 변경 요청에는 CSRF 토큰 헤더 부착
  if (isMutationMethod(method)) {
    const token = await ensureCsrfToken()
    headers.set(csrfHeaderName, token)
  }

  const normalizedPath = path.startsWith('http')
    ? path
    : `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`

  const res = await fetch(normalizedPath, {
    ...init,
    method,
    credentials: 'include',
    headers,
  })

  const body = await parseJson<T>(res)
  if (!res.ok) {
    throw new ApiError(res.status, body.message ?? '요청에 실패했습니다.')
  }

  return body.data as T
}
