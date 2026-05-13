import petShelterBackgroundSrc from '@/assets/images/story/pet/animal_shelter_background.webp'
import ragCommunityBackgroundSrc from '@/assets/images/story/rag/community_center_bg_bigger.webp'
import mnistPostOfficeBackgroundSrc from '@/assets/images/story/mnist/story-mnist-post-office-background.webp'
import townDarkBackgroundSrc from '@/assets/images/story/intro/town_dark.webp'
import townEntryBackgroundSrc from '@/assets/images/story/intro/town_entry.webp'
import townOverviewBackgroundSrc from '@/assets/images/story/intro/town_overview.webp'
import animalShelterBotSrc from '@/assets/sprites/characters/bot/pet/animal_shelter_bot_pixel_break_down.webp'
import cappyIdleSrc from '@/assets/sprites/characters/cappy/cappy-idle.webp'
import cappyRunSrc from '@/assets/sprites/characters/cappy/cappy-run-1.webp'
import guideChildIdleSrc from '@/assets/sprites/characters/ai/ai-idle-1.webp'
import communityCenterBotSrc from '@/assets/sprites/story/rag/community_center_bot_idle_1.webp'
import hohoIdleSrc from '@/assets/sprites/characters/hoho/hoho-idle-1.webp'
import namiDifficultySrc from '@/assets/sprites/characters/nami/nami-difficulty-left.webp'
import postOfficeBotSrc from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_fail_1.webp'
import playerIdleSrc from '@/assets/sprites/characters/player/player_idle_1.webp'
import wonniIdleSrc from '@/assets/sprites/characters/wonni/wonni-idle.webp'

import type { StoryScene } from '../../types'
import {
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
  townMissionMap: townOverviewBackgroundSrc,
}

const RESIDENT_SOURCES: Partial<Record<OnboardingResident, string>> = {
  nami: namiDifficultySrc,
  wonni: wonniIdleSrc,
  hoho: hohoIdleSrc,
}

export default function OnboardingStoryVisual({ scene }: { scene: StoryScene }) {
  const layout = getOnboardingVisualLayout(scene)
  const cappySrc = layout.cappy === 'run' ? cappyRunSrc : cappyIdleSrc
  const scenarioBackground =
    SCENARIO_BACKGROUNDS[layout.scenario] ??
    (layout.tone === 'grey' ? townDarkBackgroundSrc : TOWN_BACKGROUNDS[scene.backgroundKey ?? ''])
  const residentSrc = RESIDENT_SOURCES[layout.resident]

  return (
    <div className={`onboarding-story-visual place-${layout.place} scenario-${layout.scenario} tone-${layout.tone}`}>
      {scenarioBackground ? (
        <div
          className="onboarding-scenario-background"
          style={{ backgroundImage: `url(${scenarioBackground})` }}
          aria-hidden="true"
        />
      ) : (
        <>
          <div className="onboarding-town-sky" aria-hidden="true" />
          <div className="onboarding-town-ground" aria-hidden="true" />
          <div className="onboarding-town-buildings" aria-hidden="true">
            <div className="onboarding-building animal-shelter">동물보호소</div>
            <div className="onboarding-building post-office">우체국</div>
            <div className="onboarding-building town-office">마을사무소</div>
          </div>
        </>
      )}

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
          <img src={playerIdleSrc} alt="" draggable="false" />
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

      {layout.place === 'registration' ? (
        <div className="onboarding-registration-desk" aria-hidden="true">
          입구 등록대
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
