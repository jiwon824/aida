import type { ReactElement } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { signup } from '@/api/auth'
import { fetchLearningScenarioProgress } from '@/api/learningScenarios'
import { fetchCharacters } from '@/api/user'
import { useAuth } from '@/hooks/useAuth'

import SignupPage from './SignupPage'

vi.mock('react', async () => {
  const actual = await vi.importActual<typeof import('react')>('react')

  return {
    ...actual,
    useEffect: vi.fn(),
    useMemo: vi.fn((factory: () => unknown) => factory()),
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
  useNavigate: vi.fn(),
}))

vi.mock('@/api/auth', () => ({
  ApiError: class ApiError extends Error {},
  signup: vi.fn(),
}))

vi.mock('@/api/learningScenarios', () => ({
  fetchLearningScenarioProgress: vi.fn(),
}))

vi.mock('@/api/user', () => ({
  fetchCharacters: vi.fn(),
}))

vi.mock('@/features/profile/utils/profileForm', () => ({
  createVisibleCharacters: vi.fn(() => []),
  normalizeSelectedCharacterId: vi.fn((characterId: number) => characterId),
  resolveCharacterImageSrc: vi.fn((imageUrl: string) => imageUrl),
}))

vi.mock('@/hooks/useAuth', () => ({
  useAuth: vi.fn(),
}))

const navigateMock = vi.fn()
const loginMock = vi.fn()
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

describe('SignupPage', () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    ;(await import('react-router-dom')).useNavigate.mockReturnValue(navigateMock)
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      loading: false,
      login: loginMock,
      loginAsDevUser: vi.fn(),
      logout: vi.fn(),
      refreshSession: vi.fn(),
    })
    vi.mocked(fetchCharacters).mockResolvedValue({ characters: [] })
    vi.mocked(signup).mockResolvedValue({
      userId: 1,
      nickname: 'tester',
      selectedCharacter: null,
    })
    loginMock.mockResolvedValue(undefined)
    vi.mocked(fetchLearningScenarioProgress).mockResolvedValue({
      totalCount: 3,
      completedCount: 1,
      nextScenarioCode: 'MNIST',
      scenarios: [],
    })
    useStateMock
      .mockReturnValueOnce([
        { nickname: 'tester', password: '1234', passwordConfirm: '1234' },
        vi.fn(),
      ])
      .mockReturnValueOnce([[], vi.fn()])
      .mockReturnValueOnce([1, vi.fn()])
      .mockReturnValueOnce(['', vi.fn()])
      .mockReturnValueOnce(['', vi.fn()])
      .mockReturnValueOnce(['character', vi.fn()])
      .mockReturnValueOnce([false, vi.fn()])
  })

  it('uses the post-login destination after signup and automatic login succeed', async () => {
    const page = SignupPage() as ReactElement
    const form = findElementByType(page, 'form')

    await form.props.onSubmit({ preventDefault: vi.fn() })

    expect(signup).toHaveBeenCalled()
    expect(loginMock).toHaveBeenCalledWith('tester', '1234')
    expect(fetchLearningScenarioProgress).toHaveBeenCalled()
    expect(navigateMock).toHaveBeenCalledWith('/story', { replace: true })
  })
})
