import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { fetchLearningScenarioProgress } from '@/api/learningScenarios'
import { useAuth } from '@/hooks/useAuth'

import LandingPage from './LandingPage'

vi.mock('react', async () => {
  const actual = await vi.importActual<typeof import('react')>('react')

  return {
    ...actual,
    useEffect: vi.fn((effect: () => void | (() => void)) => effect()),
  }
})

vi.mock('react-router-dom', () => ({
  Link: ({ children, to, ...props }: { children: unknown; to: string }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
  Navigate: ({ to }: { to: string }) => <span data-navigate-to={to} />,
  useNavigate: vi.fn(),
}))

vi.mock('@/api/learningScenarios', () => ({
  fetchLearningScenarioProgress: vi.fn(),
}))

vi.mock('@/hooks/useAuth', () => ({
  useAuth: vi.fn(),
}))

const navigateMock = vi.fn()

describe('LandingPage', () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    ;(await import('react-router-dom')).useNavigate.mockReturnValue(navigateMock)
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

    renderToStaticMarkup(<LandingPage />)
    await Promise.resolve()
    await Promise.resolve()

    expect(fetchLearningScenarioProgress).toHaveBeenCalled()
    expect(navigateMock).toHaveBeenCalledWith('/story', { replace: true })
  })
})
