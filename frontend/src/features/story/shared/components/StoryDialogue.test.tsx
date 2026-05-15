import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import type { StoryScene } from '../../types'
import StoryDialogue from './StoryDialogue'

const baseScene: StoryScene = {
  id: 'test-scene',
  chapter: 'test',
  kind: 'dialogue',
  title: '테스트 장면',
  speaker: '플레이어',
  body: '플레이어가 도착했다.',
}

describe('StoryDialogue', () => {
  it('uses the stored player nickname only for the speaker label', () => {
    const html = renderToStaticMarkup(<StoryDialogue scene={baseScene} />)

    expect(html).toContain('새 입주자')
    expect(html).toContain('플레이어가 도착했다.')
  })
})
