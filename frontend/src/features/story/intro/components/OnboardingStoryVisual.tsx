import petShelterBackgroundSrc from '@/assets/images/story/pet/animal_shelter_background.webp'
import ragCommunityBackgroundSrc from '@/assets/images/story/rag/community_center_bg_bigger.webp'
import mnistPostOfficeBackgroundSrc from '@/assets/images/story/mnist/story-mnist-post-office-background.webp'
import townFadingBackgroundSrc from '@/assets/images/story/intro/bg-village-3.webp'
import townDarkerBackgroundSrc from '@/assets/images/story/intro/bg-village-2.webp'
import townDarkBackgroundSrc from '@/assets/images/story/intro/town_dark.webp'
import townEntryBackgroundSrc from '@/assets/images/story/intro/town_entry.webp'
import townEntryAiSrc from '@/assets/images/story/intro/town_entry_ai.webp'
import townEntryAiFailureFrame1Src from '@/assets/images/story/intro/town_entry_ai_failure_1.webp'
import townEntryAiFailureFrame2Src from '@/assets/images/story/intro/town_entry_ai_failure_2.webp'
import townEntryAiFailureFrame3Src from '@/assets/images/story/intro/town_entry_ai_failure_3.webp'
import townEntryAiFailureFrame4Src from '@/assets/images/story/intro/town_entry_ai_failure_4.webp'
import townOverviewBackgroundSrc from '@/assets/images/story/intro/town_overview.webp'
import townSquareFountainBackgroundSrc from '@/assets/images/story/intro/town_square_fountain.webp'
import runningCappyBackSrc from '@/assets/images/story/intro/running_cappy_back.webp'
import aiIdlePaddedSrc from '@/assets/sprites/characters/ai/ai-idle-1.padded.webp'
import animalShelterBotSrc from '@/assets/sprites/characters/bot/pet/animal_shelter_bot_pixel_break_down.webp'
import cappyIdleSrc from '@/assets/sprites/characters/cappy/cappy-idle.webp'
import postOfficeBotFailureFrame1Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_fail_1.webp'
import postOfficeBotFailureFrame2Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_fail_2.webp'
import postOfficeBotFailureFrame3Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_fail_3.webp'
import postOfficeBotFailureFrame4Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_fail_4.webp'
import playerIdleFrame1Src from '@/assets/sprites/characters/player/player_idle_1.webp'
import playerIdleFrame2Src from '@/assets/sprites/characters/player/player_idle_2.webp'
import playerIdleFrame3Src from '@/assets/sprites/characters/player/player_idle_3.webp'
import playerIdleFrame4Src from '@/assets/sprites/characters/player/player_idle_4.webp'
import playerCuriousFrame1Src from '@/assets/sprites/characters/player/player_curious_1.webp'
import playerCuriousFrame2Src from '@/assets/sprites/characters/player/player_curious_2.webp'
import playerCuriousFrame3Src from '@/assets/sprites/characters/player/player_curious_3.webp'
import playerCuriousFrame4Src from '@/assets/sprites/characters/player/player_curious_4.webp'
import communityCenterBotFailureFrame1Src from '@/assets/sprites/story/rag/community_center_bot_failure_1.webp'
import communityCenterBotFailureFrame2Src from '@/assets/sprites/story/rag/community_center_bot_failure_2.webp'
import communityCenterBotFailureFrame3Src from '@/assets/sprites/story/rag/community_center_bot_failure_3.webp'
import communityCenterBotFailureFrame4Src from '@/assets/sprites/story/rag/community_center_bot_failure_4.webp'
import communityCenterBotFailureFrame5Src from '@/assets/sprites/story/rag/community_center_bot_failure_5.webp'
import communityCenterBotFailureFrame6Src from '@/assets/sprites/story/rag/community_center_bot_failure_6.webp'
import cappyDeliveryIdleFrame1Src from '@/assets/sprites/story/rag/cappy_delivery_idle_1.webp'
import cappyDeliveryIdleFrame2Src from '@/assets/sprites/story/rag/cappy_delivery_idle_2.webp'
import cappyDeliveryIdleFrame3Src from '@/assets/sprites/story/rag/cappy_delivery_idle_3.webp'
import cappyDeliveryIdleFrame4Src from '@/assets/sprites/story/rag/cappy_delivery_idle_4.webp'
import cappyDeliveryRunFrame1Src from '@/assets/sprites/story/rag/cappy_delivery_run_1.webp'
import cappyDeliveryRunFrame2Src from '@/assets/sprites/story/rag/cappy_delivery_run_2.webp'
import cappyDeliveryRunFrame3Src from '@/assets/sprites/story/rag/cappy_delivery_run_3.webp'
import cappyDeliveryRunFrame4Src from '@/assets/sprites/story/rag/cappy_delivery_run_4.webp'
import cappyDeliveryRunFrame5Src from '@/assets/sprites/story/rag/cappy_delivery_run_5.webp'
import cappyDeliveryRunFrame6Src from '@/assets/sprites/story/rag/cappy_delivery_run_6.webp'
import guideChildPointLeftSrc from '@/assets/sprites/common/guide-child-point-left.webp'
import hohoStartleFrame1Src from '@/assets/sprites/story/rag/hoho_startle_1.webp'
import hohoStartleFrame2Src from '@/assets/sprites/story/rag/hoho_startle_2.webp'
import hohoStartleFrame3Src from '@/assets/sprites/story/rag/hoho_startle_3.webp'
import namiHelpSrc from '@/assets/sprites/characters/nami/nami-help.webp'
import namiDogSrc from '@/assets/sprites/characters/nami/namis-dog.webp'
import wonniConfusedWalkFrame1Src from '@/assets/sprites/characters/wonni/wonni-confused-walk-1.webp'
import wonniConfusedWalkFrame2Src from '@/assets/sprites/characters/wonni/wonni-confused-walk-2.webp'
import { useEffect, useRef, useState } from 'react'

import { useSFX } from '@/features/story/shared/hooks/useSFX'
import type { StoryScene } from '../../types'
import {
  getOnboardingVisualBeatSourceIds,
  getOnboardingVisualLayout,
  type OnboardingResident,
  type OnboardingSpeechBubbleAnchor,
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
  townMissionMap: townSquareFountainBackgroundSrc,
}

const TOWN_COLOR_LOSS_BACKGROUNDS = [
  townOverviewBackgroundSrc,
  townFadingBackgroundSrc,
  townDarkerBackgroundSrc,
  townDarkBackgroundSrc,
]

const RESIDENT_SOURCES: Partial<Record<OnboardingResident, string>> = {
  nami: namiHelpSrc,
}

const RESIDENT_FRAME_SOURCES: Partial<Record<OnboardingResident, string[]>> = {
  wonni: [wonniConfusedWalkFrame1Src, wonniConfusedWalkFrame2Src],
  hoho: [hohoStartleFrame1Src, hohoStartleFrame2Src, hohoStartleFrame3Src],
}

const POST_OFFICE_BOT_FAILURE_FRAMES = [
  postOfficeBotFailureFrame1Src,
  postOfficeBotFailureFrame2Src,
  postOfficeBotFailureFrame3Src,
  postOfficeBotFailureFrame4Src,
]

const COMMUNITY_CENTER_BOT_FAILURE_FRAMES = [
  communityCenterBotFailureFrame1Src,
  communityCenterBotFailureFrame2Src,
  communityCenterBotFailureFrame3Src,
  communityCenterBotFailureFrame4Src,
  communityCenterBotFailureFrame5Src,
  communityCenterBotFailureFrame6Src,
]

const CAPPY_DELIVERY_RUN_FRAMES = [
  cappyDeliveryRunFrame1Src,
  cappyDeliveryRunFrame2Src,
  cappyDeliveryRunFrame3Src,
  cappyDeliveryRunFrame4Src,
  cappyDeliveryRunFrame5Src,
  cappyDeliveryRunFrame6Src,
]

const CAPPY_DELIVERY_IDLE_FRAMES = [
  cappyDeliveryIdleFrame1Src,
  cappyDeliveryIdleFrame2Src,
  cappyDeliveryIdleFrame3Src,
  cappyDeliveryIdleFrame4Src,
]

const PLAYER_IDLE_FRAMES = [
  playerIdleFrame1Src,
  playerIdleFrame2Src,
  playerIdleFrame3Src,
  playerIdleFrame4Src,
]

const PLAYER_CONFUSED_FRAMES = [
  playerCuriousFrame1Src,
  playerCuriousFrame2Src,
  playerCuriousFrame3Src,
  playerCuriousFrame4Src,
]

const TOWN_ENTRY_AI_FAILURE_FRAMES = [
  townEntryAiFailureFrame1Src,
  townEntryAiFailureFrame2Src,
  townEntryAiFailureFrame3Src,
  townEntryAiFailureFrame4Src,
]

function renderFrameStack(frameSources: string[], className: string) {
  return (
    <div className={className} aria-hidden="true">
      {frameSources.map((frameSrc, index) => (
        <img
          key={frameSrc}
          className={`${className}-frame frame-${index + 1}`}
          src={frameSrc}
          alt=""
          draggable="false"
        />
      ))}
    </div>
  )
}

type OnboardingStoryVisualProps = {
  scene: StoryScene
  visualSourceId?: string
  playColorLoss?: boolean
}

function parseOnboardingSourceNumber(sourceId: string) {
  const sourceNumber = Number(sourceId.replace(/^S/, ''))
  return Number.isNaN(sourceNumber) ? null : sourceNumber
}

function isCappyWelcomeSource(sourceId: string) {
  const sourceNumber = parseOnboardingSourceNumber(sourceId)
  return sourceNumber !== null && sourceNumber >= 16 && sourceNumber <= 51
}

function isRegistrationGuideSource(sourceId: string) {
  const sourceNumber = parseOnboardingSourceNumber(sourceId)
  return sourceNumber !== null && sourceNumber >= 18 && sourceNumber <= 49
}

function isPlayerConfusedSource(sourceId: string) {
  return sourceId === 'S022'
}

function shouldHideRegistrationGuideBot(sourceId: string) {
  return sourceId === 'S018'
}

function shouldAnimateRegistrationGuideBot(sourceId: string) {
  return sourceId === 'S019'
}

function isRegistrationGuideFailureSource(sourceId: string) {
  const sourceNumber = parseOnboardingSourceNumber(sourceId)
  return sourceNumber !== null && sourceNumber >= 26 && sourceNumber <= 49
}

function shouldPinRegistrationGuideFailureFirstFrame(sourceId: string) {
  return sourceId === 'S026'
}

function shouldShowRegistrationGuideBot(sourceId: string) {
  const sourceNumber = parseOnboardingSourceNumber(sourceId)
  return sourceNumber === null || sourceNumber < 50
}

function isCappyDeliveryHurrySource(sourceId: string) {
  return sourceId === 'S047'
}

function isCappyDeliveryExitSource(sourceId: string) {
  return sourceId === 'S049'
}

function isGuideChildPointingSource(sourceId: string) {
  return sourceId === 'S060'
}

function isGuideChildEntranceSource(sourceId: string) {
  return sourceId === 'S050'
}

function shouldPlayCappyRunningSfx(sourceId: string) {
  return sourceId === 'S013' || sourceId === 'S049'
}

export default function OnboardingStoryVisual({
  scene,
  visualSourceId,
  playColorLoss = false,
}: OnboardingStoryVisualProps) {
  const { playSFX } = useSFX()
  const [cappyIdleFrameIndex, setCappyIdleFrameIndex] = useState(0)
  const [playerIdleFrameIndex, setPlayerIdleFrameIndex] = useState(0)
  const [registrationGuideFrameIndex, setRegistrationGuideFrameIndex] = useState(0)
  const lastCappyEntranceSfxSourceRef = useRef<string | null>(null)
  const lastRobotEntranceSfxSourceRef = useRef<string | null>(null)
  const visualBeatSourceIds = getOnboardingVisualBeatSourceIds(scene)
  const activeVisualSourceId = visualSourceId ?? visualBeatSourceIds[0]
  const activeScene = activeVisualSourceId ? { ...scene, sourceId: activeVisualSourceId } : scene
  const activeLayout = getOnboardingVisualLayout(activeScene)
  const activeSourceId = activeVisualSourceId ?? scene.sourceId ?? scene.id
  const visualCutSourceIds = visualBeatSourceIds.length > 0 ? visualBeatSourceIds : [scene.sourceId ?? scene.id]

  useEffect(() => {
    if (!shouldPlayCappyRunningSfx(activeSourceId)) return
    if (lastCappyEntranceSfxSourceRef.current === activeSourceId) return

    lastCappyEntranceSfxSourceRef.current = activeSourceId
    playSFX('cappy_running', false, 0.65, { stopAfterMs: 1250 })
  }, [activeSourceId, playSFX])

  useEffect(() => {
    if (activeSourceId !== 'S019') return
    if (lastRobotEntranceSfxSourceRef.current === activeSourceId) return

    lastRobotEntranceSfxSourceRef.current = activeSourceId
    playSFX('robot', false, 0.55)
  }, [activeSourceId, playSFX])

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCappyIdleFrameIndex((previousIndex) => (previousIndex + 1) % CAPPY_DELIVERY_IDLE_FRAMES.length)
      setPlayerIdleFrameIndex((previousIndex) => (previousIndex + 1) % PLAYER_IDLE_FRAMES.length)
      setRegistrationGuideFrameIndex((previousIndex) => (previousIndex + 1) % TOWN_ENTRY_AI_FAILURE_FRAMES.length)
    }, 300)

    return () => {
      window.clearInterval(timer)
    }
  }, [])

  const renderVisualCut = (sourceId: string) => {
    const visualScene = { ...scene, sourceId }
    const layout = getOnboardingVisualLayout(visualScene)
    const isCappyPickupBeat = sourceId === 'S015'
    const isCappyRunningAlertBeat = sourceId === 'S013'
    const isCappyDeliveryHurryBeat = isCappyDeliveryHurrySource(sourceId)
    const isCappyDeliveryExitBeat = isCappyDeliveryExitSource(sourceId)
    const shouldRenderCappyRunFrames = isCappyRunningAlertBeat || isCappyDeliveryHurryBeat
    const isCappyWelcomeBeat = isCappyWelcomeSource(sourceId) && layout.cappy !== 'none'
    const isGuideChildBeat = layout.showGuideChild
    const isGuideChildPointingBeat = isGuideChildPointingSource(sourceId)
    const isGuideChildEntranceBeat = isGuideChildEntranceSource(sourceId)
    const isRegistrationGuideBeat = isRegistrationGuideSource(sourceId)
    const hideRegistrationGuideBot = shouldHideRegistrationGuideBot(sourceId) || !shouldShowRegistrationGuideBot(sourceId)
    const animateRegistrationGuideBot = shouldAnimateRegistrationGuideBot(sourceId)
    const isRegistrationGuideFailureBeat = isRegistrationGuideFailureSource(sourceId)
    const registrationGuideSrc = isRegistrationGuideFailureBeat
      ? TOWN_ENTRY_AI_FAILURE_FRAMES[
          shouldPinRegistrationGuideFailureFirstFrame(sourceId) ? 0 : registrationGuideFrameIndex
        ]
      : townEntryAiSrc
    const playerFrames = isPlayerConfusedSource(sourceId) ? PLAYER_CONFUSED_FRAMES : PLAYER_IDLE_FRAMES
    const cappySrc =
      layout.cappy === 'run'
        ? cappyDeliveryRunFrame1Src
        : layout.cappy === 'alert'
          ? cappyDeliveryRunFrame3Src
          : cappyIdleSrc
    const scenarioBackground =
      SCENARIO_BACKGROUNDS[layout.scenario] ??
      TOWN_BACKGROUNDS[visualScene.backgroundKey ?? '']
    const shouldRenderColorLossBackground = visualScene.backgroundKey === 'townColorLoss'
    const residentSrc = RESIDENT_SOURCES[layout.resident]
    const residentFrames = RESIDENT_FRAME_SOURCES[layout.resident]
    const isActive = (activeVisualSourceId ?? scene.sourceId ?? scene.id) === sourceId
    const renderSpeechBubble = (anchor: OnboardingSpeechBubbleAnchor) => {
      const bubble = layout.speechBubbles.find((item) => item.anchor === anchor)
      if (!bubble) return null

      return (
        <div
          key={bubble.id}
          className={`onboarding-speech-bubble anchor-${bubble.anchor}`}
        >
          {bubble.text}
        </div>
      )
    }

    return (
      <div
        key={sourceId}
        className={`onboarding-visual-cut scenario-${layout.scenario}${isActive ? ' is-active' : ''} place-${layout.place} tone-${layout.tone}`}
      >
      {shouldRenderColorLossBackground ? (
        <div
          className={`onboarding-color-loss-background${playColorLoss ? ' is-playing' : ''}`}
          aria-hidden="true"
        >
          {TOWN_COLOR_LOSS_BACKGROUNDS.map((backgroundSrc, index) => (
            <div
              key={backgroundSrc}
              className={`onboarding-scenario-background color-loss-frame frame-${index + 1}`}
              style={{ backgroundImage: `url(${backgroundSrc})` }}
            />
          ))}
        </div>
      ) : scenarioBackground ? (
        <div
          className="onboarding-scenario-background"
          style={{ backgroundImage: `url(${scenarioBackground})` }}
          aria-hidden="true"
        />
      ) : null}

      {layout.place === 'animal-shelter' ? (
        <div className="onboarding-bot onboarding-bot-animal onboarding-bot-broken">
          <img src={animalShelterBotSrc} alt="" draggable="false" />
          {renderSpeechBubble('animal-ai')}
        </div>
      ) : null}
      {layout.place === 'post-office' ? (
        <div className="onboarding-bot onboarding-bot-post onboarding-bot-broken">
          {renderFrameStack(POST_OFFICE_BOT_FAILURE_FRAMES, 'onboarding-bot-failure-stack')}
          {renderSpeechBubble('post-ai')}
        </div>
      ) : null}
      {layout.place === 'registration' && !hideRegistrationGuideBot ? (
        <div
          className={`onboarding-bot onboarding-bot-office${isRegistrationGuideBeat ? ' onboarding-bot-registration-guide' : ''}${
            animateRegistrationGuideBot ? ' onboarding-bot-registration-guide-enter' : ''
          }${isRegistrationGuideBeat && !isRegistrationGuideFailureBeat ? ' onboarding-bot-registration-guide-idle' : ''}${
            isRegistrationGuideFailureBeat ? ' onboarding-bot-registration-guide-failure' : ''
          }`}
        >
          <img src={registrationGuideSrc} alt="" draggable="false" />
        </div>
      ) : null}
      {layout.place === 'town-office' ? (
        <div className="onboarding-bot onboarding-bot-office onboarding-bot-broken onboarding-bot-office-failure">
          {renderFrameStack(COMMUNITY_CENTER_BOT_FAILURE_FRAMES, 'onboarding-bot-failure-stack')}
          {renderSpeechBubble('office-ai')}
        </div>
      ) : null}

      {residentFrames ? (
        <div className={`onboarding-resident resident-${layout.resident} resident-startled`}>
          {renderFrameStack(residentFrames, 'onboarding-resident-startled-stack')}
          {renderSpeechBubble('resident')}
        </div>
      ) : residentSrc ? (
        <div className={`onboarding-resident resident-${layout.resident}`}>
          <img src={residentSrc} alt="" draggable="false" />
          {layout.resident === 'nami' ? (
            <img
              className="onboarding-resident-held-pet"
              src={namiDogSrc}
              alt=""
              draggable="false"
            />
          ) : null}
          {renderSpeechBubble('resident')}
        </div>
      ) : null}

      {layout.showPlayer ? (
        <div className={`onboarding-player onboarding-player-animated${isCappyWelcomeBeat ? ' onboarding-player-cappy-welcome' : ''}${isGuideChildBeat ? ' onboarding-player-guide-facing' : ''}`}>
          <img src={playerFrames[playerIdleFrameIndex % playerFrames.length]} alt="" draggable="false" />
        </div>
      ) : null}

      {layout.showGuideChild ? (
        <div className={`onboarding-guide-child onboarding-guide-child-facing-player${isGuideChildEntranceBeat ? ' onboarding-guide-child-walk-in' : ''}`}>
          <img
            className={`onboarding-guide-child-image${isGuideChildPointingBeat ? ' onboarding-guide-child-pointing-image' : ''}`}
            src={isGuideChildPointingBeat ? guideChildPointLeftSrc : aiIdlePaddedSrc}
            alt=""
            draggable="false"
          />
        </div>
      ) : null}

      {layout.cappy !== 'none' ? (
        <div className={`onboarding-cappy cappy-${layout.cappy}${isCappyPickupBeat ? ' cappy-pickup' : ''}${isCappyRunningAlertBeat ? ' cappy-run-looping' : ''}${isCappyDeliveryHurryBeat ? ' cappy-delivery-hurry' : ''}${isCappyDeliveryExitBeat ? ' cappy-delivery-exit' : ''}${isCappyWelcomeBeat ? ' cappy-welcome' : ''}`}>
          {isCappyDeliveryExitBeat ? (
            <img
              className="onboarding-cappy-exit-back"
              src={runningCappyBackSrc}
              alt=""
              draggable="false"
            />
          ) : shouldRenderCappyRunFrames ? (
            <div className="onboarding-cappy-run-loop" aria-hidden="true">
              {CAPPY_DELIVERY_RUN_FRAMES.map((frameSrc, index) => (
                <img
                  key={frameSrc}
                  className={`onboarding-cappy-run-frame run-frame-${index + 1}`}
                  src={frameSrc}
                  alt=""
                  draggable="false"
                />
              ))}
            </div>
          ) : isCappyWelcomeBeat ? (
            <img
              src={CAPPY_DELIVERY_IDLE_FRAMES[cappyIdleFrameIndex]}
              alt=""
              draggable="false"
            />
          ) : (
            <img src={cappySrc} alt="" draggable="false" />
          )}
          {layout.cappy === 'alert' && !isCappyWelcomeBeat ? <span className="onboarding-alert-mark">!!</span> : null}
        </div>
      ) : null}

      </div>
    )
  }

  return (
    <div className={`onboarding-story-visual place-${activeLayout.place} scenario-${activeLayout.scenario} tone-${activeLayout.tone}`}>
      {visualCutSourceIds.map(renderVisualCut)}
    </div>
  )
}
