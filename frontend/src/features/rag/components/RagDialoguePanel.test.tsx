import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import RagDialoguePanel from './RagDialoguePanel'

describe('RagDialoguePanel', () => {
  it('renders speaker, dialogue body, and action slot', () => {
    const html = renderToStaticMarkup(
      <RagDialoguePanel speaker="AI" action={<button type="button">Next</button>}>
        <p>Choose the right card.</p>
      </RagDialoguePanel>,
    )

    expect(html).toContain('rag-dialogue-panel')
    expect(html).toContain('story-scene-dialogue-panel')
    expect(html).toContain('aria-live="polite"')
    expect(html).toContain('rag-dialogue-speaker')
    expect(html).toContain('AI')
    expect(html).toContain('Choose the right card.')
    expect(html).toContain('rag-dialogue-action')
    expect(html).toContain('Next')
  })

  it('omits the speaker node when speaker is not provided', () => {
    const html = renderToStaticMarkup(
      <RagDialoguePanel>
        <p>Body only</p>
      </RagDialoguePanel>,
    )

    expect(html).not.toContain('rag-dialogue-speaker')
    expect(html).toContain('Body only')
  })
})
