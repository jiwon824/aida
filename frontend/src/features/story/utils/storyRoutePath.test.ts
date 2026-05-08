import { describe, expect, it } from 'vitest'

import { getStoryPrototypeRedirect, getStoryScenarioPath } from './storyRoutePath'

describe('storyRoutePath', () => {
  it('maps PET to the dedicated intro route', () => {
    expect(getStoryScenarioPath('PET')).toBe('/story/pet/intro')
  })

  it('keeps other scenarios on the shared story route', () => {
    expect(getStoryScenarioPath('MNIST')).toBe('/story/mnist')
    expect(getStoryScenarioPath('RAG')).toBe('/story/rag')
  })

  it('redirects authenticated generic story entry to the dedicated PET route', () => {
    expect(getStoryPrototypeRedirect({
      entryMode: 'authenticated',
      requestedScenarioCode: null,
      resolvedScenarioCode: 'PET',
    })).toBe('/story/pet/intro')
  })

  it('redirects authenticated direct PET requests to the dedicated PET route', () => {
    expect(getStoryPrototypeRedirect({
      entryMode: 'authenticated',
      requestedScenarioCode: 'PET',
      resolvedScenarioCode: 'PET',
    })).toBe('/story/pet/intro')
  })

  it('does not redirect onboarding or non-PET story routes', () => {
    expect(getStoryPrototypeRedirect({
      entryMode: 'onboarding',
      requestedScenarioCode: null,
      resolvedScenarioCode: 'PET',
    })).toBeNull()

    expect(getStoryPrototypeRedirect({
      entryMode: 'authenticated',
      requestedScenarioCode: 'MNIST',
      resolvedScenarioCode: 'MNIST',
    })).toBeNull()
  })
})