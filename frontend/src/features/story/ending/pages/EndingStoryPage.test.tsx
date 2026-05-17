import { readFileSync } from 'node:fs'

import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import { BgmProvider } from '@/features/audio/BgmProvider'
import EndingStoryPage from './EndingStoryPage'

describe('EndingStoryPage', () => {
  it('uses the shared full-frame stage advance control for stage scenes', () => {
    const html = renderToStaticMarkup(
      <BgmProvider>
        <MemoryRouter>
          <EndingStoryPage />
        </MemoryRouter>
      </BgmProvider>,
    )

    expect(html).not.toContain('story-back-action')
    expect(html).toContain('ending-story-next-action')
    expect(html).toContain('story-scene-advance')
    expect(html).toContain('story-scene-advance-label')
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
