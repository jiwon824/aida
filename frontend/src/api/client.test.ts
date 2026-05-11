import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ApiError, request } from './client'

describe('api client', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('uses the response status text when a non-ok response body is empty', async () => {
    fetchMock.mockResolvedValue(
      new Response('', {
        status: 502,
        statusText: 'Bad Gateway',
      }),
    )

    await expect(request('/story')).rejects.toEqual(new ApiError(502, 'Bad Gateway'))
  })

  it('uses the response status text when a non-ok response body is malformed', async () => {
    fetchMock.mockResolvedValue(
      new Response('<html>gateway</html>', {
        status: 502,
        statusText: 'Bad Gateway',
      }),
    )

    await expect(request('/story')).rejects.toEqual(new ApiError(502, 'Bad Gateway'))
  })

  it('still throws a syntax error when a successful response body is malformed', async () => {
    fetchMock.mockResolvedValue(
      new Response('<html>ok</html>', {
        status: 200,
        statusText: 'OK',
      }),
    )

    await expect(request('/story')).rejects.toBeInstanceOf(SyntaxError)
  })
})