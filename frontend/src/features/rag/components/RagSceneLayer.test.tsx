import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import RagSceneLayer from './RagSceneLayer'

describe('RagSceneLayer', () => {
  it('renders a decorative scene layer with a children slot', () => {
    const html = renderToStaticMarkup(
      <RagSceneLayer>
        <span className="character-slot">character</span>
      </RagSceneLayer>,
    )

    expect(html).toContain('rag-scene-layer')
    expect(html).toContain('aria-hidden="true"')
    expect(html).toContain('character-slot')
  })
})
