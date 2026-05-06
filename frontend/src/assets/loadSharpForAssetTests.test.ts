import { describe, expect, it } from 'vitest'

import { loadSharpForAssetTests } from './loadSharpForAssetTests'

describe('loadSharpForAssetTests', () => {
  it('returns null instead of throwing when sharp cannot be resolved', () => {
    expect(() =>
      loadSharpForAssetTests({
        requirePaths: ['sharp-does-not-exist-for-test'],
      }),
    ).not.toThrow()

    expect(
      loadSharpForAssetTests({
        requirePaths: ['sharp-does-not-exist-for-test'],
      }),
    ).toBeNull()
  })
})
