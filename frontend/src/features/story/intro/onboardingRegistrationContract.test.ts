import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

const pageSource = readFileSync('src/features/story/pages/StoryPrototypePage.tsx', 'utf8')
const onboardingCss = readFileSync('src/features/story/intro/story-intro.css', 'utf8')
const onboardingStorySource = readFileSync('src/features/story/data/onboardingStory.ts', 'utf8')

function cssBlock(selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = onboardingCss.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{(?<body>[^}]*)\\}`))

  return match?.groups?.body ?? ''
}

describe('onboarding registration UI contract', () => {
  it('renders the nickname step as a dedicated full-scene overlay instead of the lower dialogue panel', () => {
    expect(pageSource).toContain('registrationStep === "nickname"')
    expect(pageSource).toContain('onboarding-nickname-registration-scene')
    expect(pageSource).toContain('registrationStep === "nickname" || registrationStep === "password"')
  })

  it('attaches the nickname registration UI to the visible nickname scene marker', () => {
    expect(onboardingStorySource).toContain("if (sceneId === 'onboarding-s029') return 'nickname'")
    expect(onboardingStorySource).not.toContain("if (sceneId === 'onboarding-s031') return 'nickname'")
    expect(onboardingStorySource).toContain('"id": "onboarding-s028"')
    expect(onboardingStorySource).toContain('"nextSceneId": "onboarding-s030"')
    expect(onboardingStorySource).toContain('"id": "onboarding-s030"')
    expect(onboardingStorySource).toContain('"nextSceneId": "onboarding-s029"')
    expect(pageSource).toContain('if (resolvedScene.id === "onboarding-s029")')
    expect(pageSource).toContain('setSceneId("onboarding-s033")')
  })

  it('renders the password step as a dedicated full-scene overlay instead of the lower dialogue panel', () => {
    expect(onboardingStorySource).not.toContain("if (sceneId === 'onboarding-s032') return 'password'")
    expect(onboardingStorySource).toContain("if (sceneId === 'onboarding-s035') return 'password'")
    expect(onboardingStorySource).toContain('"id": "onboarding-s030"')
    expect(onboardingStorySource).toContain('"nextSceneId": "onboarding-s033"')
    expect(onboardingStorySource).toContain('"nextSceneId": "onboarding-s035"')
    expect(pageSource).toContain('registrationStep === "password"')
    expect(pageSource).toContain('onboarding-password-registration-scene')
    expect(pageSource).toContain('registrationStep === "nickname" || registrationStep === "password"')
    expect(cssBlock('.onboarding-password-registration-fields')).toContain('display: grid')
    expect(cssBlock('.onboarding-password-registration-fields')).toContain('gap: 12px')
  })

  it('keeps the nickname card in the first cream-card layout for review', () => {
    expect(pageSource).toContain('입주자 등록')
    expect(pageSource).toContain('마을에서 부를 별명')
    expect(pageSource).not.toContain('카피가 주민 카드에 새 이름을 적어둘게요.')
    expect(pageSource).toContain('2자 이상 10자 이하로 입력해주세요')
  })

  it('matches MNIST focused UI with a dark overlay and centered cream registration card', () => {
    expect(cssBlock('.onboarding-nickname-registration-scene')).toContain('position: absolute')
    expect(cssBlock('.onboarding-nickname-registration-scene')).toContain('inset: 0')
    expect(cssBlock('.onboarding-nickname-registration-scene')).toContain('pointer-events: auto')
    expect(cssBlock('.onboarding-nickname-registration-scene::before')).toContain('background: rgb(0 0 0 / 72%)')
    expect(cssBlock('.onboarding-nickname-registration-card')).toContain('width: min(500px, calc(100% - 32px))')
    expect(cssBlock('.onboarding-nickname-registration-card')).toContain('rgba(255, 250, 239, 0.96)')
    expect(cssBlock('.onboarding-nickname-registration-card')).toContain('border-radius: 8px')
    expect(cssBlock('.onboarding-nickname-registration-copy')).toContain('justify-items: start')
    expect(cssBlock('.onboarding-nickname-registration-copy')).toContain('text-align: left')
    expect(cssBlock('.onboarding-nickname-registration-badge')).toContain('background: transparent')
    expect(cssBlock('.onboarding-nickname-registration-badge')).toContain('border-bottom: 3px solid #d6b56f')
    expect(cssBlock('.onboarding-nickname-registration-input:focus')).toContain('border-color: #6f8f3b')
  })

  it('uses the MNIST-style block depth for the nickname card and primary action', () => {
    expect(cssBlock('.onboarding-nickname-registration-card')).toContain('border: 4px solid #2f2924')
    expect(cssBlock('.onboarding-nickname-registration-card')).toContain('box-shadow:')
    expect(cssBlock('.onboarding-nickname-registration-card')).toContain('0 10px 0 #8b5a24')
    expect(cssBlock('.onboarding-nickname-registration-actions .story-text-action')).toContain('background: #ffb84d')
    expect(cssBlock('.onboarding-nickname-registration-actions .story-text-action')).toContain('box-shadow: 0 5px 0 #8b5a24')
    expect(cssBlock('.onboarding-nickname-registration-actions .story-text-action:active')).toContain('transform: translateY(2px)')
    expect(cssBlock('.onboarding-nickname-registration-actions .story-text-action:active')).toContain('box-shadow: 0 3px 0 #8b5a24')
  })
})
