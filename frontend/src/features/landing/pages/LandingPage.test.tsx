import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import LandingPage from './LandingPage'

describe('LandingPage', () => {
  it('renders the landing content without requiring an auth redirect', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    )

    expect(html).toContain('landing-layout')
    expect(html).toContain('landing-actions')
    expect(html).not.toContain('data-navigate-to')
  })
})
