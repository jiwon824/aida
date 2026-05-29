import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

const pageSource = readFileSync('src/features/story/pages/StoryPrototypePage.tsx', 'utf8')
const onboardingCss = [
  readFileSync('src/features/story/intro/story-intro.css', 'utf8'),
  readFileSync('src/features/story/shared/story.css', 'utf8'),
].join('\n')
const onboardingStorySource = readFileSync('src/features/story/data/onboardingStory.ts', 'utf8')

function cssBlock(selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = onboardingCss.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{(?<body>[^}]*)\\}`))

  return match?.groups?.body ?? ''
}

describe('onboarding registration UI contract', () => {
  it('does not render the prototype back button in story playback', () => {
    expect(pageSource).not.toContain('story-back-action')
    expect(pageSource).not.toContain('getPreviousSceneIdForScenario')
  })

  it('renders the nickname step as a dedicated full-scene overlay instead of the lower dialogue panel', () => {
    expect(pageSource).toContain('registrationStep === "nickname"')
    expect(pageSource).toContain('onboarding-nickname-registration-scene')
  })

  it('renders the character selection step after the town color loss warning', () => {
    expect(onboardingStorySource).toContain('"id": "onboarding-s011-character"')
    expect(onboardingStorySource).toContain('"nextSceneId": "onboarding-s011-character"')
    expect(onboardingStorySource).toContain("if (sceneId === 'onboarding-s011-character') return 'character'")
    expect(pageSource).toContain('registrationStep === "character"')
    expect(pageSource).toContain('onboarding-character-registration-scene')
    expect(pageSource).toContain('ONBOARDING_PLAYER_CHARACTER_IDS.map')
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
    expect(pageSource).toContain('setSceneId("onboarding-s037")')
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
    expect(cssBlock('.onboarding-nickname-registration-input:focus')).toContain('border-color: #ffd36a')
    expect(cssBlock('.onboarding-nickname-registration-input')).toContain('font-weight: 500')
    expect(cssBlock('.story-registration-error')).toContain('min-height: 22px')
    expect(cssBlock('.story-registration-error.is-empty')).toContain('visibility: hidden')
    expect(pageSource).toContain('registrationError ? "" : "is-empty"')
  })

  it('uses the MNIST-style block depth for the nickname card and primary action', () => {
    expect(cssBlock('.onboarding-nickname-registration-card')).toContain('border: 4px solid #5b3b1e')
    expect(cssBlock('.onboarding-nickname-registration-card')).toContain('box-shadow:')
    expect(cssBlock('.onboarding-nickname-registration-card')).toContain('0 10px 0 #8b5a24')
    expect(cssBlock('.onboarding-nickname-registration-actions .story-text-action')).toContain('background: #ffb84d')
    expect(cssBlock('.onboarding-nickname-registration-actions .story-text-action')).toContain('border: 3px solid #5b3b1e')
    expect(cssBlock('.onboarding-nickname-registration-actions .story-text-action')).toContain('box-shadow: 0 5px 0 #8b5a24')
    expect(cssBlock('.onboarding-nickname-registration-actions .story-text-action:active')).toContain('transform: translateY(2px)')
    expect(cssBlock('.onboarding-nickname-registration-actions .story-text-action:active')).toContain('box-shadow: 0 3px 0 #8b5a24')
  })

  it('uses the selected onboarding character for signup', () => {
    expect(onboardingStorySource).toContain("if (sceneId === 'onboarding-s011-character') return 'character'")
    expect(pageSource).toContain('onboarding-character-registration-scene')
    expect(pageSource).not.toContain('continueCharacterStep')
    expect(pageSource).not.toContain('fetchCharacters')
    expect(pageSource).toContain('DEFAULT_ONBOARDING_SELECTED_CHARACTER_ID = 1')
    expect(pageSource).toContain('selectedCharacterId: registrationForm.selectedCharacterId')
  })

  it('renders the favorite color and food step after Cappy asks for resident card details', () => {
    expect(onboardingStorySource).toContain("if (sceneId === 'onboarding-s038') return 'preference'")
    expect(onboardingStorySource).toContain('"id": "onboarding-s037"')
    expect(onboardingStorySource).toContain('"nextSceneId": "onboarding-s038"')
    expect(pageSource).toContain('registrationStep === "preference"')
    expect(pageSource).toContain('onboarding-preference-registration-scene')
    expect(pageSource).toContain('onboarding-preference-registration-fields')
    expect(pageSource).toContain('name="favoriteColor"')
    expect(pageSource).toContain('name="favoriteFood"')
    expect(pageSource).toContain('주민 카드 작성')
    expect(pageSource).toContain('카피에게 알려줄 정보를 적어 주세요.')
  })

  it('saves onboarding preference input into the story draft and RAG resident card', () => {
    expect(pageSource).toContain('favoriteColor: ""')
    expect(pageSource).toContain('favoriteFood: ""')
    expect(pageSource).toContain('const continuePreferenceStep')
    expect(pageSource).toContain('favoriteColor: registrationForm.favoriteColor.trim()')
    expect(pageSource).toContain('favoriteFood: registrationForm.favoriteFood.trim()')
    expect(pageSource).toContain('await saveRagUserCard({')
    expect(pageSource).toContain('favoriteColor: profileDraft.favoriteColor')
    expect(pageSource).toContain('favoriteFood: profileDraft.favoriteFood')
  })

  it('keeps the onboarding preference explanation to one dialogue beat and skips asset-only stage beats in playback', () => {
    expect(onboardingStorySource).toContain('"id": "onboarding-s038"')
    expect(onboardingStorySource).toContain('"nextSceneId": "onboarding-s039"')
    expect(onboardingStorySource).toContain('"id": "onboarding-s039"')
    expect(onboardingStorySource).toContain('AI는 자료가 부족해도 그럴듯하게 말할 수 있어요. 그래서 주민 카드처럼 정확한 근거가 필요해요.')
    expect(onboardingStorySource).toContain('"nextSceneId": "onboarding-s042"')
    expect(onboardingStorySource).toContain('"id": "onboarding-s040"')
    expect(onboardingStorySource).toContain('에셋 작업용: 카피가 주민 카드에 적힌 정보를 확인하는 장면')
    expect(onboardingStorySource).toContain('"id": "onboarding-s044"')
    expect(onboardingStorySource).toContain('에셋 작업용: 카피가 주민 카드를 가방에 소중히 넣는 장면')
    expect(onboardingStorySource).toContain('"id": "onboarding-s043"')
    expect(onboardingStorySource).toContain('"nextSceneId": "onboarding-s045"')
  })
})
