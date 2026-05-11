import type { ReactElement } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useAuth } from '@/hooks/useAuth'

import LoginPage from './LoginPage'

vi.mock('react', async () => {
  const actual = await vi.importActual<typeof import('react')>('react')

  return {
    ...actual,
    useState: vi.fn(),
  }
})

vi.mock('react-router-dom', () => ({
  Link: ({ children, to, ...props }: { children: unknown; to: string }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
  useLocation: vi.fn(() => ({ state: null })),
}))

vi.mock('@/api/auth', () => ({
  ApiError: class ApiError extends Error {},
}))

vi.mock('@/hooks/useAuth', () => ({
  useAuth: vi.fn(),
}))

const loginMock = vi.fn()
const loginAsDevUserMock = vi.fn()
const useStateMock = vi.mocked((await import('react')).useState)

function findElementByType(element: ReactElement, type: string): ReactElement {
  if (element.type === type) {
    return element
  }

  const children = element.props.children
  const childList = Array.isArray(children) ? children : [children]

  for (const child of childList) {
    if (child && typeof child === 'object' && 'type' in child) {
      try {
        return findElementByType(child as ReactElement, type)
      } catch {
        // Keep searching siblings.
      }
    }
  }

  throw new Error(`Could not find ${type}`)
}

function findElementByText(element: ReactElement, text: string): ReactElement {
  if (element.props?.children === text) {
    return element
  }

  const children = element.props.children
  const childList = Array.isArray(children) ? children : [children]

  for (const child of childList) {
    if (child && typeof child === 'object' && 'type' in child) {
      try {
        return findElementByText(child as ReactElement, text)
      } catch {
        // Keep searching siblings.
      }
    }
  }

  throw new Error(`Could not find element with text: ${text}`)
}

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      loading: false,
      login: loginMock,
      loginAsDevUser: loginAsDevUserMock,
      logout: vi.fn(),
      refreshSession: vi.fn(),
    })
    loginMock.mockResolvedValue(undefined)
    useStateMock
      .mockReturnValueOnce(['tester', vi.fn()])
      .mockReturnValueOnce(['1234', vi.fn()])
      .mockReturnValueOnce([null, vi.fn()])
      .mockReturnValueOnce([false, vi.fn()])
  })

  it('delegates redirection to the public route guard after a successful login', async () => {
    const page = LoginPage() as ReactElement
    const form = findElementByType(page, 'form')

    await form.props.onSubmit({ preventDefault: vi.fn() })

    expect(loginMock).toHaveBeenCalledWith('tester', '1234')
  })

  it('does not compute a separate destination for dev login', async () => {
    const page = LoginPage() as ReactElement
    const devLoginButton = findElementByText(page, '개발용 임시 로그인')

    await devLoginButton.props.onClick()

    expect(loginAsDevUserMock).toHaveBeenCalledTimes(1)
  })
})