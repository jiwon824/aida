import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { fetchLearningScenarioProgress } from '@/api/learningScenarios'
import { useAuth } from '@/hooks/useAuth'

import PublicOnlyRoute from './PublicOnlyRoute'

vi.mock('react', async () => {
  const actual = await vi.importActual<typeof import('react')>('react')

  return {
    ...actual,
    useEffect: vi.fn((effect: () => void | (() => void)) => effect()),
  }
})

vi.mock('react-router-dom', () => ({
  Navigate: ({ to }: { to: string }) => <span data-navigate-to={to} />,
  Outlet: () => <main data-outlet />,
  useLocation: vi.fn(),
  useNavigate: vi.fn(),
}))

vi.mock('@/api/learningScenarios', () => ({
  fetchLearningScenarioProgress: vi.fn(),
}))

vi.mock('@/hooks/useAuth', () => ({
  useAuth: vi.fn(),
}))

const navigateMock = vi.fn()

describe('PublicOnlyRoute', () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    ;(await import('react-router-dom')).useNavigate.mockReturnValue(navigateMock)
    ;(await import('react-router-dom')).useLocation.mockReturnValue({ state: undefined })
    vi.mocked(fetchLearningScenarioProgress).mockResolvedValue({
      totalCount: 3,
      completedCount: 1,
      nextScenarioCode: 'MNIST',
      scenarios: [],
    })
  })

  it('sends authenticated users to their post-login destination', async () => {
    vi.mocked(useAuth).mockReturnValue({
      user: {
        userId: 1,
        nickname: 'tester',
        selectedCharacter: null,
      },
      loading: false,
      login: vi.fn(),
      loginAsDevUser: vi.fn(),
      logout: vi.fn(),
      refreshSession: vi.fn(),
    })

    renderToStaticMarkup(<PublicOnlyRoute />)
    await Promise.resolve()
    await Promise.resolve()

    expect(fetchLearningScenarioProgress).toHaveBeenCalled()
    expect(navigateMock).toHaveBeenCalledWith('/story', { replace: true })
  })

  it('keeps the original redirected path for authenticated users on login', async () => {
    ;(await import('react-router-dom')).useLocation.mockReturnValue({
      state: { from: { pathname: '/story/pet/intro' } },
    })

    vi.mocked(useAuth).mockReturnValue({
      user: {
        userId: 1,
        nickname: 'tester',
        selectedCharacter: null,
      },
      loading: false,
      login: vi.fn(),
      loginAsDevUser: vi.fn(),
      logout: vi.fn(),
      refreshSession: vi.fn(),
    })

    renderToStaticMarkup(<PublicOnlyRoute />)
    await Promise.resolve()
    await Promise.resolve()

    expect(fetchLearningScenarioProgress).not.toHaveBeenCalled()
    expect(navigateMock).toHaveBeenCalledWith('/story/pet/intro', { replace: true })
  })
})
