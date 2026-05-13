import petShelterBackgroundSrc from '@/assets/images/story/pet/animal_shelter_background.webp'
import ragCommunityBackgroundSrc from '@/assets/images/story/rag/community_center_bg_bigger.webp'
import mnistPostOfficeBackgroundSrc from '@/assets/images/story/mnist/story-mnist-post-office-background.webp'
import townDarkBackgroundSrc from '@/assets/images/story/intro/town_dark.webp'
import townEntryBackgroundSrc from '@/assets/images/story/intro/town_entry.webp'
import townOverviewBackgroundSrc from '@/assets/images/story/intro/town_overview.webp'
import playerImageSrc from '@/assets/images/story/rag/player_img.webp'
import animalShelterBotSrc from '@/assets/sprites/characters/bot/pet/animal_shelter_bot_pixel_break_down.webp'
import cappyIdleSrc from '@/assets/sprites/characters/cappy/cappy-idle.webp'
import cappyRunSrc from '@/assets/sprites/characters/cappy/cappy-run-1.webp'
import guideChildIdleSrc from '@/assets/sprites/characters/ai/ai-idle-1.webp'
import communityCenterBotSrc from '@/assets/sprites/story/rag/community_center_bot_idle_1.webp'
import hohoIdleSrc from '@/assets/sprites/characters/hoho/hoho-idle-1.webp'
import namiDifficultySrc from '@/assets/sprites/characters/nami/nami-difficulty-left.webp'
import postOfficeBotSrc from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_fail_1.webp'
import wonniIdleSrc from '@/assets/sprites/characters/wonni/wonni-idle.webp'

import type { StoryScene } from '../../types'
import {
  getOnboardingVisualBeatSourceIds,
  getOnboardingVisualLayout,
  type OnboardingResident,
  type OnboardingVisualScenario,
} from '../onboardingVisualLayout'

const SCENARIO_BACKGROUNDS: Partial<Record<OnboardingVisualScenario, string>> = {
  pet: petShelterBackgroundSrc,
  mnist: mnistPostOfficeBackgroundSrc,
  rag: ragCommunityBackgroundSrc,
}

const TOWN_BACKGROUNDS: Partial<Record<string, string>> = {
  townOpening: townOverviewBackgroundSrc,
  townEntry: townEntryBackgroundSrc,
  townRegistration: townEntryBackgroundSrc,
  townMissionMap: townEntryBackgroundSrc,
}

const RESIDENT_SOURCES: Partial<Record<OnboardingResident, string>> = {
  nami: namiDifficultySrc,
  wonni: wonniIdleSrc,
  hoho: hohoIdleSrc,
}

type OnboardingStoryVisualProps = {
  scene: StoryScene
  visualSourceId?: string
}

export default function OnboardingStoryVisual({ scene, visualSourceId }: OnboardingStoryVisualProps) {
  const visualBeatSourceIds = getOnboardingVisualBeatSourceIds(scene)
  const activeVisualSourceId = visualSourceId ?? visualBeatSourceIds[0]
  const activeScene = activeVisualSourceId ? { ...scene, sourceId: activeVisualSourceId } : scene
  const activeLayout = getOnboardingVisualLayout(activeScene)
  const visualCutSourceIds = visualBeatSourceIds.length > 0 ? visualBeatSourceIds : [scene.sourceId ?? scene.id]

  const renderVisualCut = (sourceId: string) => {
    const visualScene = { ...scene, sourceId }
    const layout = getOnboardingVisualLayout(visualScene)
    const cappySrc = layout.cappy === 'run' ? cappyRunSrc : cappyIdleSrc
    const scenarioBackground =
      SCENARIO_BACKGROUNDS[layout.scenario] ??
      (layout.tone === 'grey' ? townDarkBackgroundSrc : TOWN_BACKGROUNDS[visualScene.backgroundKey ?? ''])
    const residentSrc = RESIDENT_SOURCES[layout.resident]
    const isActive = (activeVisualSourceId ?? scene.sourceId ?? scene.id) === sourceId

    return (
      <div
        key={sourceId}
        className={`onboarding-visual-cut scenario-${layout.scenario}${isActive ? ' is-active' : ''} place-${layout.place} tone-${layout.tone}`}
      >
      {scenarioBackground ? (
        <div
          className="onboarding-scenario-background"
          style={{ backgroundImage: `url(${scenarioBackground})` }}
          aria-hidden="true"
        />
      ) : null}

      {layout.place === 'animal-shelter' ? (
        <div className="onboarding-bot onboarding-bot-animal">
          <img src={animalShelterBotSrc} alt="" draggable="false" />
        </div>
      ) : null}
      {layout.place === 'post-office' ? (
        <div className="onboarding-bot onboarding-bot-post">
          <img src={postOfficeBotSrc} alt="" draggable="false" />
        </div>
      ) : null}
      {layout.place === 'town-office' || layout.place === 'registration' ? (
        <div className="onboarding-bot onboarding-bot-office">
          <img src={communityCenterBotSrc} alt="" draggable="false" />
        </div>
      ) : null}

      {residentSrc ? (
        <div className={`onboarding-resident resident-${layout.resident}`}>
          <img src={residentSrc} alt="" draggable="false" />
        </div>
      ) : null}

      {layout.showPlayer ? (
        <div className="onboarding-player">
          <img src={playerImageSrc} alt="" draggable="false" />
        </div>
      ) : null}

      {layout.showGuideChild ? (
        <div className="onboarding-guide-child">
          <img src={guideChildIdleSrc} alt="" draggable="false" />
        </div>
      ) : null}

      {layout.cappy !== 'none' ? (
        <div className={`onboarding-cappy cappy-${layout.cappy}`}>
          <img src={cappySrc} alt="" draggable="false" />
          {layout.cappy === 'alert' ? <span className="onboarding-alert-mark">!!</span> : null}
        </div>
      ) : null}

      {layout.showLetters ? (
        <div className="onboarding-letters" aria-hidden="true">
          <span className="onboarding-letter letter-1" />
          <span className="onboarding-letter letter-2" />
          <span className="onboarding-letter letter-3" />
        </div>
      ) : null}

      {layout.speechBubbles.map((bubble) => (
        <div
          key={bubble.id}
          className={`onboarding-speech-bubble anchor-${bubble.anchor}`}
        >
          {bubble.text}
        </div>
      ))}
      </div>
    )
  }

  return (
    <div className={`onboarding-story-visual place-${activeLayout.place} scenario-${activeLayout.scenario} tone-${activeLayout.tone}`}>
      {visualCutSourceIds.map(renderVisualCut)}
    </div>
  )
}
