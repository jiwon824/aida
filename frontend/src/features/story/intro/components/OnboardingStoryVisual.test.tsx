import { readFileSync } from 'node:fs'

import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { ONBOARDING_STORY_SCENES } from '../../data/onboardingStory'
import OnboardingStoryVisual from './OnboardingStoryVisual'

function scene(sourceId: string) {
  const found = ONBOARDING_STORY_SCENES.find((item) => item.sourceId === sourceId)
  if (!found) throw new Error(`Missing scene ${sourceId}`)
  return found
}

describe('OnboardingStoryVisual', () => {
  it('plays the Cappy running SFX when Cappy asks who arrived', () => {
    const source = readFileSync(__dirname + '/OnboardingStoryVisual.tsx', 'utf8')

    expect(source).toContain("sourceId === 'S013' || sourceId === 'S049'")
    expect(source).toContain("playSFX('cappy_running', false, 0.65, { stopAfterMs: 1250 })")
  })

  it('plays the shared robot SFX when the registration guide bot enters', () => {
    const source = readFileSync(__dirname + '/OnboardingStoryVisual.tsx', 'utf8')

    expect(source).toContain("import { useSFX } from '@/features/story/shared/hooks/useSFX'")
    expect(source).toContain("activeSourceId !== 'S019'")
    expect(source).toContain("playSFX('robot', false, 0.55)")
  })

  it('renders the opening town state for the first onboarding scene', () => {
    const html = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S001')} />)

    expect(html).toContain('onboarding-story-visual')
    expect(html).toContain('place-town')
    expect(html).toContain('tone-bright')
    expect(html).toContain('town_overview')
  })

  it('keeps the strange AI intro on the overview background and darkens the color-loss warning', () => {
    const strangeAiIntroHtml = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S004')} />)
    const colorLossWarningHtml = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S011')} />)
    const entryHtml = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S013')} />)

    expect(strangeAiIntroHtml).toContain('town_overview')
    expect(strangeAiIntroHtml).not.toContain('bg-village-3')
    expect(colorLossWarningHtml).toContain('onboarding-color-loss-background')
    expect(colorLossWarningHtml).not.toContain('onboarding-color-loss-background is-playing')
    expect(colorLossWarningHtml).toContain('town_overview')
    expect(colorLossWarningHtml).toContain('bg-village-3')
    expect(colorLossWarningHtml).toContain('bg-village-2')
    expect(colorLossWarningHtml).toContain('town_dark')
    expect(entryHtml).toContain('town_entry')
    expect(entryHtml).not.toContain('onboarding-town-buildings')
  })

  it('starts the color-loss background animation only when requested', () => {
    const html = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S011')} playColorLoss />)

    expect(html).toContain('onboarding-color-loss-background is-playing')
  })

  it('keeps registration at the entry and switches child scenes to the town square background', () => {
    const registrationHtml = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S018')} />)
    const missionMapHtml = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S050')} />)

    expect(registrationHtml).toContain('town_entry')
    expect(missionMapHtml).toContain('town_square_fountain')
    expect(missionMapHtml).not.toContain('town_entry.webp')
    expect(registrationHtml).not.toContain('onboarding-registration-desk')
  })

  it('keeps using the town square background after the guide child appears', () => {
    const html = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S051')} />)

    expect(html).toContain('onboarding-guide-child')
    expect(html).toContain('town_square_fountain')
    expect(html).not.toContain('town_overview')
  })

  it('renders minor beats as speech bubbles inside the visual area', () => {
    const html = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S007')} />)

    expect(html).toContain('onboarding-speech-bubble')
    expect(html).toContain('이 편지는 1번지로 갑니다!')
    expect(html).toContain('아니, 7번지인데요!')
  })

  it('renders wrong-answer beats with scenario-specific backgrounds, robots, and residents', () => {
    const petHtml = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S006')} />)
    const mnistHtml = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S007')} />)
    const ragHtml = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S008')} />)

    expect(petHtml).toContain('scenario-pet')
    expect(petHtml).toContain('animal_shelter_background')
    expect(petHtml).toContain('animal_shelter_bot_pixel_break_down')
    expect(petHtml).toContain('resident-nami')
    expect(petHtml).toContain('nami-help')
    expect(petHtml).toContain('namis-dog')
    expect(petHtml).toContain('onboarding-resident-held-pet')

    expect(mnistHtml).toContain('scenario-mnist')
    expect(mnistHtml).toContain('story-mnist-post-office-background')
    expect(mnistHtml).toContain('postoffice_bot_pixel_fail_1')
    expect(mnistHtml).toContain('postoffice_bot_pixel_fail_4')
    expect(mnistHtml).toContain('wonni-confused-walk')
    expect(mnistHtml).toContain('resident-wonni')

    expect(ragHtml).toContain('scenario-rag')
    expect(ragHtml).toContain('community_center_bg')
    expect(ragHtml).toContain('community_center_bot_failure_1')
    expect(ragHtml).toContain('community_center_bot_failure_6')
    expect(ragHtml).toContain('hoho_startle')
    expect(ragHtml).toContain('resident-hoho')
  })

  it('can render a later montage cut while keeping the first narration scene active', () => {
    const html = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S006')} visualSourceId="S008" />)

    expect(html).toContain('onboarding-visual-cut scenario-rag is-active')
    expect(html).toContain('community_center_bg')
    expect(html).toContain('resident-hoho')
  })

  it('renders visual beat examples as stacked crossfade layers', () => {
    const html = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S006')} visualSourceId="S007" />)

    expect(html).toContain('onboarding-visual-cut scenario-pet')
    expect(html).toContain('onboarding-visual-cut scenario-mnist is-active')
    expect(html).toContain('onboarding-visual-cut scenario-rag')
    expect(html).toContain('animal_shelter_background')
    expect(html).toContain('story-mnist-post-office-background')
    expect(html).toContain('community_center_bg')
  })

  it('renders Cappy and the player for the entry sequence', () => {
    const html = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S012')} />)

    expect(html).toContain('onboarding-cappy')
    expect(html).toContain('cappy_delivery_run_1')
    expect(html).toContain('onboarding-player')
    expect(html).toContain('onboarding-player-animated')
    expect(html).toContain('player_idle_1')
    expect(html).not.toContain('wonni-letter-pile')
    expect(html).not.toContain('onboarding-letter letter-1')
  })

  it('renders a pickup animation for the visible dropped-letter dialogue beat', () => {
    const html = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S015')} />)

    expect(html).toContain('cappy-pickup')
    expect(html).toContain('cappy_delivery_run_3')
    expect(html).not.toContain('cappy_giving_a_letter')
    expect(html).not.toContain('wonni-letter-pile')
  })

  it('keeps rendering the player when Cappy asks who arrived', () => {
    const html = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S013')} />)

    expect(html).toContain('onboarding-player')
    expect(html).toContain('player_idle_1')
    expect(html).toContain('cappy-run-looping')
    expect(html).toContain('onboarding-cappy-run-frame run-frame-6')
    expect(html).toContain('cappy_delivery_run_3')
  })

  it('animates Cappy with delivery idle frames during the welcome lines', () => {
    const html = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S016')} />)

    expect(html).toContain('cappy-welcome')
    expect(html).toContain('onboarding-player-cappy-welcome')
    expect(html).toContain('cappy_delivery_idle_1')
    expect(html).not.toContain('onboarding-alert-mark')
  })

  it('keeps Cappy and the player separated for the first registration guide line', () => {
    const html = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S018')} />)

    expect(html).toContain('cappy-welcome')
    expect(html).toContain('onboarding-player-cappy-welcome')
    expect(html).not.toContain('onboarding-bot-registration-guide')
    expect(html).toContain('cappy_delivery_idle_1')
  })

  it('keeps the same Cappy and player treatment for the unsure line', () => {
    const html = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S020')} />)

    expect(html).toContain('cappy-welcome')
    expect(html).toContain('onboarding-player-cappy-welcome')
    expect(html).toContain('cappy_delivery_idle_1')
  })

  it('animates the entrance AI only on its first visible registration beat', () => {
    const firstVisibleAiHtml = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S019')} />)
    const laterAiHtml = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S026')} />)

    expect(firstVisibleAiHtml).toContain('onboarding-bot-registration-guide')
    expect(firstVisibleAiHtml).toContain('onboarding-bot-registration-guide-enter')
    expect(firstVisibleAiHtml).toContain('onboarding-bot-registration-guide-idle')
    expect(firstVisibleAiHtml).toContain('town_entry_ai')
    expect(firstVisibleAiHtml).not.toContain('town_entry_ai_failure')
    expect(firstVisibleAiHtml).not.toContain('community_center_bot')
    expect(laterAiHtml).toContain('onboarding-bot-registration-guide')
    expect(laterAiHtml).not.toContain('onboarding-bot-registration-guide-enter')
    expect(laterAiHtml).not.toContain('onboarding-bot-registration-guide-idle')
    expect(laterAiHtml).toContain('onboarding-bot-registration-guide-failure')
    expect(laterAiHtml).toContain('town_entry_ai_failure_1')
  })

  it('keeps the same Cappy and player treatment through later registration lines', () => {
    const aiLineHtml = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S026')} />)
    const beforeAiHtml = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S049')} />)

    expect(aiLineHtml).toContain('cappy-welcome')
    expect(aiLineHtml).toContain('onboarding-player-cappy-welcome')
    expect(aiLineHtml).toContain('onboarding-bot-registration-guide')
    expect(aiLineHtml).toContain('town_entry_ai_failure_1')
    expect(aiLineHtml).toContain('cappy_delivery_idle_1')
    expect(beforeAiHtml).toContain('cappy-welcome')
    expect(beforeAiHtml).toContain('cappy-delivery-exit')
    expect(beforeAiHtml).toContain('onboarding-player-cappy-welcome')
    expect(beforeAiHtml).toContain('onboarding-bot-registration-guide')
    expect(beforeAiHtml).toContain('town_entry_ai_failure_1')
    expect(beforeAiHtml).toContain('running_cappy_back')
  })

  it('keeps the registration guide normal before the unsupported claim line', () => {
    const aiLineHtml = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S025')} />)

    expect(aiLineHtml).toContain('town_entry_ai')
    expect(aiLineHtml).toContain('onboarding-bot-registration-guide-idle')
    expect(aiLineHtml).not.toContain('town_entry_ai_failure')
    expect(aiLineHtml).not.toContain('onboarding-bot-registration-guide-failure')
  })

  it('pins the unsupported claim line to the first broken AI frame', () => {
    const aiLineHtml = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S026')} />)

    expect(aiLineHtml).toContain('town_entry_ai_failure_1')
    expect(aiLineHtml).not.toContain('town_entry_ai_failure_2')
    expect(aiLineHtml).not.toContain('town_entry_ai_failure_3')
    expect(aiLineHtml).not.toContain('town_entry_ai_failure_4')
  })

  it('switches Cappy to run frames before he exits into the village', () => {
    const hurryHtml = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S047')} />)
    const exitHtml = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S049')} />)

    expect(hurryHtml).toContain('cappy-delivery-hurry')
    expect(hurryHtml).toContain('onboarding-cappy-run-frame run-frame-6')
    expect(exitHtml).toContain('cappy-delivery-exit')
    expect(exitHtml).toContain('running_cappy_back')
    expect(exitHtml).not.toContain('onboarding-cappy-run-frame run-frame-6')
  })

  it('uses the confused player frames for the player rebuttal line', () => {
    const html = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S022')} />)

    expect(html).toContain('onboarding-player-cappy-welcome')
    expect(html).toContain('player_curious_1')
    expect(html).not.toContain('player_idle_1')
  })

  it('renders only the guide child in the visual area after Ai appears', () => {
    const beforeAiHtml = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S049')} />)
    const aiHtml = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S051')} />)

    expect(beforeAiHtml).not.toContain('onboarding-guide-child')
    expect(aiHtml).toContain('onboarding-guide-child')
    expect(aiHtml).toContain('onboarding-guide-child-facing-player')
    expect(aiHtml).toContain('onboarding-player-guide-facing')
    expect(aiHtml).toContain('ai-idle-1.padded')
    expect(aiHtml).not.toContain('guide-child-point-left')
    expect(aiHtml).not.toContain('town_entry_ai')
    expect(aiHtml).not.toContain('onboarding-bot-registration-guide')
    expect(aiHtml).not.toContain('community_center_bot')
    expect(aiHtml).not.toContain('onboarding-cappy')
    expect(aiHtml).not.toContain('onboarding-player-cappy-welcome')
    expect(aiHtml).not.toContain('cappy_delivery_idle_1')
  })

  it('uses the pointing child pose only for the final prompt line', () => {
    const earlierAiHtml = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S058')} />)
    const finalPromptHtml = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S060')} />)

    expect(earlierAiHtml).toContain('ai-idle-1.padded')
    expect(earlierAiHtml).not.toContain('guide-child-point-left')
    expect(finalPromptHtml).toContain('guide-child-point-left')
    expect(finalPromptHtml).toContain('onboarding-guide-child-pointing-image')
    expect(finalPromptHtml).not.toContain('ai-idle-1.padded')
  })

  it('walks the guide child in only on the first child appearance', () => {
    const firstVisibleAppearanceHtml = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S050')} />)
    const laterAppearanceHtml = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S051')} />)
    const laterAiHtml = renderToStaticMarkup(<OnboardingStoryVisual scene={scene('S053')} />)

    expect(firstVisibleAppearanceHtml).toContain('onboarding-guide-child-walk-in')
    expect(laterAppearanceHtml).not.toContain('onboarding-guide-child-walk-in')
    expect(laterAiHtml).not.toContain('onboarding-guide-child-walk-in')
  })
})
