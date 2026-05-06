import { describe, expect, it } from 'vitest'

import { resolvePostLoginDestination } from './postLoginDestination'

describe('resolvePostLoginDestination', () => {
  it('keeps the protected path that redirected to login', async () => {
    await expect(resolvePostLoginDestination({ from: { pathname: '/mnist' } })).resolves.toBe('/mnist')
  })

  it('sends users without a redirect target to the learning hub', async () => {
    await expect(resolvePostLoginDestination(undefined)).resolves.toBe('/home')
  })
})
