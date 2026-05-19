import { readFileSync } from 'node:fs'

import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'

import { BgmProvider } from '@/features/audio/BgmProvider'
import EndingStoryPage from './EndingStoryPage'

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: null,
  }),
}))

describe('EndingStoryPage', () => {
  it('auto-advances the opening overview without rendering manual next controls', () => {
    const html = renderToStaticMarkup(
      <BgmProvider>
        <MemoryRouter>
          <EndingStoryPage />
        </MemoryRouter>
      </BgmProvider>,
    )

    expect(html).not.toContain('story-back-action')
    expect(html).not.toContain('ending-story-next-action')
    expect(html).not.toContain('story-scene-advance')
    expect(html).not.toContain('story-scene-advance-label')
    expect(html).not.toContain('story-actions')
  })

  it('plays the shared click SFX from every ending advance entry point', () => {
    const source = readFileSync(__dirname + '/EndingStoryPage.tsx', 'utf8')

    expect(source).toContain("import { useSFX } from '@/features/story/shared/hooks/useSFX'")
    expect(source).toContain('const { playSFX } = useSFX()')
    expect(source).toContain("playSFX('click', false, 0.5)")
    expect(source).toContain('const advanceStoryWithClick = useCallback')
    expect(source).toContain('onAdvance={advanceStoryWithClick}')
    expect(source).toContain('onClick={advanceStoryWithClick}')
  })

  it('uses a silent timer to move from the S260 overview into the first dialogue', () => {
    const source = readFileSync(__dirname + '/EndingStoryPage.tsx', 'utf8')

    expect(source).toContain('const ENDING_OVERVIEW_AUTO_ADVANCE_MS = 2000')
    expect(source).toContain('overviewAutoAdvanceTimerRef')
    expect(source).toContain("resolvedScene.sourceId !== 'S260'")
    expect(source).toContain('advanceStory()')
  })

  it('plays the mapped ending TTS for the resolved scene', () => {
    const source = readFileSync(__dirname + '/EndingStoryPage.tsx', 'utf8')

    expect(source).toContain("import { useStoryTTS } from '../../shared/hooks/useStoryTTS'")
    expect(source).toContain("import { getEndingStoryTts } from '../endingTts'")
    expect(source).toContain('const { playStoryTTS, stopStoryTTS } = useStoryTTS()')
    expect(source).toContain('const playEndingTtsForScene = useCallback')
    expect(source).toContain('playStoryTTS(getEndingStoryTts(nextResolvedScene))')
    expect(source).toContain('playEndingTtsForScene(nextSceneId)')
  })
})
