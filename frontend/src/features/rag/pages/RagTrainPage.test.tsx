import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import RagTrainPage from './RagTrainPage'

describe('RagTrainPage', () => {
  it('renders the initial RAG mission intro screen', () => {
    const html = renderToStaticMarkup(<RagTrainPage />)

    expect(html).toContain('자료 카드 찾기')
    expect(html).toContain('시작하기')
    expect(html).not.toContain('RAG placeholder')
    expect(html).not.toContain('data-character="user"')
  })
})
