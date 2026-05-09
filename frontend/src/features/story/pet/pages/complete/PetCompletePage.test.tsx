import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import PetCompletePage, {
  PET_COMPLETE_QUIZ_SCENE_ID,
  getNextPetCompleteQuizStep,
} from './PetCompletePage'

vi.mock('react-router-dom', () => ({
  useNavigate: () => vi.fn(),
}))

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: null,
    refreshSession: vi.fn(),
  }),
}))

describe('PetCompletePage', () => {
  it('renders S123B as a dedicated quiz overlay without the shared dialogue panel', () => {
    const html = renderToStaticMarkup(<PetCompletePage initialSceneId={PET_COMPLETE_QUIZ_SCENE_ID} />)

    expect(html).toContain('pet-complete-quiz-scene')
    expect(html).toContain('pet-complete-quiz-dim')
    expect(html).toContain('pet-complete-quiz-top-copy')
    expect(html).toContain('그럼 오늘 배운 걸 확인해볼까?')
    expect(html).not.toContain('story-scene-dialogue-panel')
    expect(html).not.toContain('aria-label="플레이어 위치"')
    expect(html).not.toContain('aria-label="아이 위치"')
    expect(html).not.toContain('aria-label="나미 위치"')
    expect(html).not.toContain('aria-label="유치원 AI 위치"')
  })

  it('advances the quiz state from intro to question to answer and then exits the overlay', () => {
    expect(getNextPetCompleteQuizStep('intro')).toBe('question')
    expect(getNextPetCompleteQuizStep('question')).toBe('answer')
    expect(getNextPetCompleteQuizStep('answer')).toBe(null)
  })
})
