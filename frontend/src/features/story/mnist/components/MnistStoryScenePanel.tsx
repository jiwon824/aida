import { useEffect, useMemo, useRef, useState } from 'react'
import confetti from 'canvas-confetti'

import postofficeBotSrc from '@/assets/images/story/mnist/postoffice_bot.webp'
import postOfficeBotPixelIdle1Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_idle_1.webp'
import postOfficeBotPixelScan1Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_scan_1.webp'
import postOfficeBotPixelScan2Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_scan_2.webp'
import postOfficeBotPixelScan3Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_scan_3.webp'
import postOfficeBotPixelScan4Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_scan_4.webp'
import guideChildPointLeftSrc from '@/assets/sprites/common/guide-child-point-left.webp'
import aiIdleSrc from '@/assets/sprites/characters/ai/ai-idle-1.webp'
import aiIdlePortraitSrc from '@/assets/sprites/characters/portraits/ai-idle-1.webp'
import postOfficeBotPortraitSrc from '@/assets/sprites/characters/portraits/postoffice_bot.webp'
import wonniIdlePortraitSrc from '@/assets/sprites/characters/portraits/wonni-idle-1.webp'
import wonniJumpSrc from '@/assets/sprites/characters/wonni/wonni-jump-1.webp'
import MnistStoryExperience from '@/features/mnist/components/MnistStoryExperience'
import { createLocalStorageMnistStorage } from '@/features/mnist/storage/localStorageMnistStorage'
import type { MnistSample } from '@/features/mnist/types'
import { trainDenseHead } from '@/features/mnist/utils/mnistTraining'
import {
  createInitialMnistStoryExperienceState,
  getMnistStoryExperienceCoachingDialogue,
  getMnistStoryExperienceCharacterReaction,
  type MnistStoryExperienceCharacterReaction,
  type MnistStoryExperienceCoachingDialogue,
  type MnistStoryExperienceCoachingSpeaker,
  type MnistStoryExperienceState,
  type MnistStoryExperienceStep,
} from '@/features/mnist/utils/mnistStoryExperience'
import { StoryCharacterDialogueLeft } from '@/features/story/shared/components/StoryCharacterDialogue'
import { useSFX } from '@/features/story/shared/hooks/useSFX'
import { getPlayerCharacterAssets } from '@/features/story/utils/playerCharacterAssets'
import { useAuth } from '@/hooks/useAuth'

export type MnistStoryPreviewStep = Extract<MnistStoryExperienceStep, 'ready-to-train' | 'augmenting' | 'test-draw' | 'test-result'>

type MnistStoryScenePanelProps = {
  onComplete: () => void
  previewStep?: MnistStoryPreviewStep
}

const COACHING_SPEAKER_PORTRAITS: Record<MnistStoryExperienceCoachingSpeaker, string> = {
  아이: aiIdlePortraitSrc,
  워니: wonniIdlePortraitSrc,
  '우체국 AI': postOfficeBotPortraitSrc,
}

const CHARACTER_REACTION_IMAGES: Record<MnistStoryExperienceCharacterReaction['speaker'], string> = {
  아이: aiIdleSrc,
  워니: wonniJumpSrc,
  '우체국 AI': postofficeBotSrc,
}

function getCoachingSpeakerPortraitClassName(imageSrc: string) {
  if (imageSrc === aiIdlePortraitSrc) return 'mnist-dialogue-ai-portrait'
  return undefined
}

function getCoachingSpeakerPortraitBottomOffset(imageSrc: string) {
  if (imageSrc === aiIdlePortraitSrc) return '-80px'
  return undefined
}

function getCharacterReactionImage(
  reaction: MnistStoryExperienceCharacterReaction,
  isFocusedTestReaction: boolean,
) {
  if (isFocusedTestReaction && reaction.speaker === '아이') return guideChildPointLeftSrc
  return CHARACTER_REACTION_IMAGES[reaction.speaker]
}

function getReadyCheerCharacters(playerImageSrc: string) {
  return [
  {
    id: 'child',
    imageSrc: aiIdleSrc,
    message: '30장 다 모았다!',
  },
  {
    id: 'wonni',
    imageSrc: wonniJumpSrc,
    message: '최고야, 카드가 가득 찼어!',
  },
  {
    id: 'player',
    imageSrc: playerImageSrc,
    message: '내가 해냈어!',
  },
  ] as const
}

function fireMnistReadyConfetti() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const colors = ['#f6c65b', '#f18aa7', '#7fc9ff', '#95dd7c', '#c99bff']
  const end = Date.now() + 2000

  // 컨페티와 함께 팡파르 효과음 재생
  const fanfareSfx = new Audio(`/assets/audio/sfx_mnist_fanfare.mp3?v=${Date.now()}`)
  fanfareSfx.volume = 0.7
  fanfareSfx.play().catch(() => {})

  function frame() {
    confetti({
      particleCount: 7,
      angle: 58,
      spread: 72,
      startVelocity: 48,
      scalar: 1.35,
      origin: { x: 0.12, y: 0.78 },
      colors,
    })
    confetti({
      particleCount: 7,
      angle: 122,
      spread: 72,
      startVelocity: 48,
      scalar: 1.35,
      origin: { x: 0.58, y: 0.78 },
      colors,
    })

    if (Date.now() < end) requestAnimationFrame(frame)
  }

  frame()
}

function getVisibleCoachingDialogue(
  state: MnistStoryExperienceState,
  nickname?: string,
): MnistStoryExperienceCoachingDialogue | null {
  if (state.step === 'collect-cards' && state.currentDigitIndex > 0) return null
  return getMnistStoryExperienceCoachingDialogue(state, nickname)
}

function createPreviewImageData(seed: number) {
  const imageData = new Float32Array(28 * 28)

  for (let y = 5; y < 23; y += 1) {
    const x = Math.min(23, Math.max(4, 7 + Math.floor((y + seed) / 3)))
    imageData[y * 28 + x] = 1
    imageData[y * 28 + x + 1] = 0.75
  }

  return imageData
}

function createPreviewSamples(): MnistSample[] {
  return Array.from({ length: 6 }, (_, index) => ({
    id: `mnist-preview-${index}`,
    imageData: createPreviewImageData(index),
    label: index % 10,
    sourceMode: 'tutorial',
    collectedAt: index + 1,
  }))
}

function createPreviewInitialState(step: MnistStoryPreviewStep): MnistStoryExperienceState {
  const isTestPreview = step === 'test-draw' || step === 'test-result'

  return {
    step,
    targetDigit: isTestPreview ? 3 : 9,
    collectedCount: 3,
    requiredCount: 3,
    currentDigitIndex: 9,
    predictedDigit: step === 'test-result' ? 3 : null,
    testDigits: [3, 2, 7],
    testIndex: 0,
  }
}

export default function MnistStoryScenePanel({ onComplete, previewStep }: MnistStoryScenePanelProps) {
  const { user } = useAuth()
  const ownerKey = user ? `user:${user.userId}` : 'dev-local'
  const storage = useMemo(() => createLocalStorageMnistStorage(ownerKey), [ownerKey])
  const [collectedSamples, setCollectedSamples] = useState<MnistSample[]>([])
  const nickname = user?.nickname
  const initialExperienceState = useMemo(
    () => (previewStep ? createPreviewInitialState(previewStep) : createInitialMnistStoryExperienceState()),
    [previewStep],
  )
  const [experienceState, setExperienceState] = useState<MnistStoryExperienceState>(initialExperienceState)
  const [isPredicting, setIsPredicting] = useState(false)
  const [visibleCoachingDialogue, setVisibleCoachingDialogue] = useState<MnistStoryExperienceCoachingDialogue | null>(
    () => getVisibleCoachingDialogue(initialExperienceState, nickname),
  )
  const [characterReaction, setCharacterReaction] = useState(
    () => getMnistStoryExperienceCharacterReaction(initialExperienceState, nickname),
  )
  const { playSFX } = useSFX()
  const visibleCoachingPortrait = visibleCoachingDialogue
    ? COACHING_SPEAKER_PORTRAITS[visibleCoachingDialogue.speaker]
    : undefined
  const previewSamples = useMemo(() => (previewStep ? createPreviewSamples() : []), [previewStep])
  const visibleSamples = previewStep ? previewSamples : collectedSamples
  const showReadyCheer = experienceState.step === 'ready-to-train'
  const isFocusedTestReaction =
    characterReaction !== null && (experienceState.step === 'test-draw' || experienceState.step === 'test-result')
  const showCollectionReaction = characterReaction !== null && experienceState.step === 'collect-cards'
  const hasFiredReadyConfettiRef = useRef(false)
  const playerAssets = getPlayerCharacterAssets(user?.selectedCharacter?.characterId)
  const readyCheerCharacters = useMemo(
    () => getReadyCheerCharacters(playerAssets.idlePortrait),
    [playerAssets.idlePortrait],
  )

  useEffect(() => {
    if (!showReadyCheer) {
      hasFiredReadyConfettiRef.current = false
      return
    }
    if (hasFiredReadyConfettiRef.current) return

    hasFiredReadyConfettiRef.current = true
    fireMnistReadyConfetti()
    playSFX('cartoon_jump', false, 0.8)
  }, [showReadyCheer, playSFX])

  return (
    <>
      <div className="story-mnist-interaction-layer" data-story-learning-connected="true">
        <MnistStoryExperience
          collectedSamples={visibleSamples}
          collectionReactionSlot={
            showCollectionReaction ? (
              <div className="story-mnist-collection-reaction" aria-hidden="true">
                <div className="story-mnist-collection-reaction-character">
                  <img src={getCharacterReactionImage(characterReaction, isFocusedTestReaction)} alt="" />
                  <div className="mnist-speech-bubble story-mnist-collection-reaction-bubble">
                    {characterReaction.message}
                  </div>
                </div>
              </div>
            ) : null
          }
          guideReactionSlot={
            characterReaction !== null && isFocusedTestReaction ? (
              isPredicting || characterReaction.speaker === '우체국 AI' ? (
                (() => {
                  const spriteState = isPredicting ? 'is-scanning' : 'is-idle'
                  const spriteFrames = isPredicting
                    ? [postOfficeBotPixelScan1Src, postOfficeBotPixelScan2Src, postOfficeBotPixelScan3Src, postOfficeBotPixelScan4Src]
                    : [postOfficeBotPixelIdle1Src]
                  return (
                <div className="mnist-story-guide-reaction" aria-hidden="true">
                  <div className="mnist-story-postoffice-ai">
                    <div className={['mnist-story-postoffice-sprite', spriteState].join(' ')}>
                      {spriteFrames.map((source, index) => (
                        <img
                          key={source}
                          className={`mnist-story-postoffice-sprite-frame frame-${index + 1}`}
                          src={source}
                          alt=""
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <div
                      className={['mnist-speech-bubble', 'mnist-speech-bubble-left', 'mnist-story-postoffice-bubble', isPredicting ? 'is-scanning' : ''].filter(Boolean).join(' ')}
                    >
                      {isPredicting ? '살펴보는 중입니다.' : characterReaction.message}
                    </div>
                  </div>
                </div>
                  )
                })()
              ) : (
                <div className="mnist-story-guide-reaction" aria-hidden="true">
                  <img src={getCharacterReactionImage(characterReaction, isFocusedTestReaction)} alt="" />
                  <div className="mnist-speech-bubble mnist-speech-bubble-left mnist-story-guide-reaction-bubble">
                    {characterReaction.message}
                  </div>
                </div>
              )
            ) : null
          }
          displayVariant="story"
          initialState={previewStep ? initialExperienceState : undefined}
          selectedCharacterId={user?.selectedCharacter?.characterId}
          scriptFinalTestPredictions
          onCollectSample={async (sample) => {
            const savedSample = await storage.addCumulativeSample(sample)
            storage.addSample(1, savedSample)
            setCollectedSamples((prev) => [...prev, savedSample])
            return savedSample
          }}
          onStateChange={(s) => {
            setExperienceState(s)
            setVisibleCoachingDialogue(getVisibleCoachingDialogue(s, nickname))
            setCharacterReaction(getMnistStoryExperienceCharacterReaction(s, nickname))
          }}
          onPredictingChange={setIsPredicting}
          onTrainSamples={
            previewStep
              ? async () => new Promise<void>(() => {})
              : async (samples) => {
                  const summary = await trainDenseHead(samples, {
                    persistPersonalWeights: false,
                  })
                  storage.setTrainSummary(1, summary)
                }
          }
          onComplete={onComplete}
        />
        {characterReaction !== null && !isFocusedTestReaction && !showCollectionReaction ? (
          <div
            className={[
              'story-mnist-character-reaction',
              characterReaction.speaker === '우체국 AI' ? 'is-ai-reaction' : '',
            ].filter(Boolean).join(' ')}
            aria-hidden="true"
          >
            <img src={getCharacterReactionImage(characterReaction, isFocusedTestReaction)} alt="" />
            <div className="mnist-speech-bubble story-mnist-character-reaction-bubble">
              {characterReaction.message}
            </div>
          </div>
        ) : null}
        {showReadyCheer ? (
          <>
            <style>{`.mnist-character { opacity: 0 !important; }`}</style>
            <div className="story-mnist-ready-cheer" aria-hidden="true">
            {readyCheerCharacters.map((character) => (
              <div key={character.id} className={`story-mnist-ready-cheer-character ${character.id}`}>
                <img src={character.imageSrc} alt="" />
                <div className="mnist-speech-bubble story-mnist-ready-cheer-bubble">
                  {character.message}
                </div>
              </div>
            ))}
          </div>
          </>
        ) : null}
      </div>
      {visibleCoachingDialogue !== null ? (
        <StoryCharacterDialogueLeft
          characterName={visibleCoachingDialogue.speaker}
          characterImageSrc={visibleCoachingPortrait}
          portraitClassName={
            visibleCoachingPortrait ? getCoachingSpeakerPortraitClassName(visibleCoachingPortrait) : undefined
          }
          portraitBottomOffset={
            visibleCoachingPortrait ? getCoachingSpeakerPortraitBottomOffset(visibleCoachingPortrait) : undefined
          }
        >
          <p className="story-dialogue-text">{visibleCoachingDialogue.message}</p>
        </StoryCharacterDialogueLeft>
      ) : null}
    </>
  )
}
