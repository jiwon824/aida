import { useEffect, useMemo, useRef, useState } from 'react'
import confetti from 'canvas-confetti'

import postofficeBotSrc from '@/assets/images/story/mnist/postoffice_bot.webp'
import postOfficeBotPixelIdle1Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_idle_1.webp'
import postOfficeBotPixelScan1Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_scan_1.webp'
import postOfficeBotPixelScan2Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_scan_2.webp'
import postOfficeBotPixelScan3Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_scan_3.webp'
import postOfficeBotPixelScan4Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_scan_4.webp'
import postOfficeBotPixelFail1Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_fail_1.webp'
import postOfficeBotPixelFail2Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_fail_2.webp'
import postOfficeBotPixelFail3Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_fail_3.webp'
import postOfficeBotPixelFail4Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_fail_4.webp'
import postOfficeBotPixelSuccess1Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_success_1.webp'
import postOfficeBotPixelSuccess2Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_success_2.webp'
import postOfficeBotPixelSuccess3Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_success_3.webp'
import postOfficeBotPixelSuccess4Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_success_4.webp'
import guideChildPointLeftSrc from '@/assets/sprites/common/guide-child-point-left.webp'
import aiIdleSrc from '@/assets/sprites/characters/ai/ai-idle-1.webp'
import aiIdlePortraitSrc from '@/assets/sprites/characters/portraits/ai-idle-1.webp'
import postOfficeBotPortraitSrc from '@/assets/sprites/characters/portraits/postoffice_bot.webp'
import playerIdleSrc from '@/assets/sprites/characters/player/player_idle_1.webp'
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

function getCharacterReactionImage(
  reaction: MnistStoryExperienceCharacterReaction,
  isFocusedTestReaction: boolean,
) {
  if (isFocusedTestReaction && reaction.speaker === '아이') return guideChildPointLeftSrc
  return CHARACTER_REACTION_IMAGES[reaction.speaker]
}

const READY_CHEER_CHARACTERS = [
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
    imageSrc: playerIdleSrc,
    message: '내가 해냈어!',
  },
] as const

function fireMnistReadyConfetti() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const colors = ['#f6c65b', '#f18aa7', '#7fc9ff', '#95dd7c', '#c99bff']
  const end = Date.now() + 2000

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
  const previewSamples = useMemo(() => (previewStep ? createPreviewSamples() : []), [previewStep])
  const visibleSamples = previewStep ? previewSamples : collectedSamples
  const showReadyCheer = experienceState.step === 'ready-to-train'
  const isFocusedTestReaction =
    characterReaction !== null && (experienceState.step === 'test-draw' || experienceState.step === 'test-result')
  const showCollectionReaction = characterReaction !== null && experienceState.step === 'collect-cards'
  const hasFiredReadyConfettiRef = useRef(false)

  useEffect(() => {
    if (!showReadyCheer) {
      hasFiredReadyConfettiRef.current = false
      return
    }
    if (hasFiredReadyConfettiRef.current) return

    hasFiredReadyConfettiRef.current = true
    fireMnistReadyConfetti()
  }, [showReadyCheer])

  return (
    <>
      <div className="story-mnist-interaction-layer" data-story-learning-connected="true">
        {/* TODO[dev]: 학습 스킵 임시 버튼 — 배포 전 이 블록 통째로 삭제 */}
        <button
          type="button"
          onClick={onComplete}
          style={{
            position: 'absolute',
            top: 12,
            right: 12,
            zIndex: 10,
            padding: '6px 12px',
            background: '#ff6b6b',
            color: '#ffffff',
            border: '2px solid #2f2924',
            borderRadius: 6,
            fontSize: 12,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          학습 건너뛰기 (임시)
        </button>
        {/* /TODO[dev] */}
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
                  const showFail =
                    !isPredicting &&
                    experienceState.step === 'test-result' &&
                    experienceState.predictedDigit !== null &&
                    experienceState.predictedDigit !== experienceState.targetDigit
                  const showSuccess =
                    !isPredicting &&
                    experienceState.step === 'test-result' &&
                    experienceState.predictedDigit !== null &&
                    experienceState.predictedDigit === experienceState.targetDigit
                  const spriteState = isPredicting ? 'is-scanning' : showFail ? 'is-fail' : showSuccess ? 'is-success' : 'is-idle'
                  const spriteFrames = isPredicting
                    ? [postOfficeBotPixelScan1Src, postOfficeBotPixelScan2Src, postOfficeBotPixelScan3Src, postOfficeBotPixelScan4Src]
                    : showFail
                      ? [postOfficeBotPixelFail1Src, postOfficeBotPixelFail2Src, postOfficeBotPixelFail3Src, postOfficeBotPixelFail4Src]
                      : showSuccess
                        ? [postOfficeBotPixelSuccess1Src, postOfficeBotPixelSuccess2Src, postOfficeBotPixelSuccess3Src, postOfficeBotPixelSuccess4Src]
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
          initialState={previewStep ? initialExperienceState : undefined}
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
            {READY_CHEER_CHARACTERS.map((character) => (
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
          characterImageSrc={COACHING_SPEAKER_PORTRAITS[visibleCoachingDialogue.speaker]}
        >
          <p className="story-dialogue-text">{visibleCoachingDialogue.message}</p>
        </StoryCharacterDialogueLeft>
      ) : null}
    </>
  )
}
