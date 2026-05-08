import { useMemo, useState } from 'react'

import aiIdleSrc from '@/assets/sprites/characters/ai/ai-idle-1.webp'
import MnistStoryExperience from '@/features/mnist/components/MnistStoryExperience'
import { createLocalStorageMnistStorage } from '@/features/mnist/storage/localStorageMnistStorage'
import type { MnistSample } from '@/features/mnist/types'
import { trainDenseHead } from '@/features/mnist/utils/mnistTraining'
import {
  createInitialMnistStoryExperienceState,
  getMnistStoryExperienceCoachingMessage,
  type MnistStoryExperienceState,
  type MnistStoryExperienceStep,
} from '@/features/mnist/utils/mnistStoryExperience'
import { StoryCharacterDialogueLeft } from '@/features/story/shared/components/StoryCharacterDialogue'
import { useAuth } from '@/hooks/useAuth'

export type MnistStoryPreviewStep = Extract<MnistStoryExperienceStep, 'ready-to-train' | 'augmenting'>

type MnistStoryScenePanelProps = {
  onComplete: () => void
  previewStep?: MnistStoryPreviewStep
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
  return {
    step,
    targetDigit: 9,
    collectedCount: 3,
    requiredCount: 3,
    currentDigitIndex: 9,
    predictedDigit: null,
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
  const [coachingMessage, setCoachingMessage] = useState<string | null>(
    () => getMnistStoryExperienceCoachingMessage(createInitialMnistStoryExperienceState(), nickname),
  )
  const previewSamples = useMemo(() => (previewStep ? createPreviewSamples() : []), [previewStep])
  const visibleSamples = previewStep ? previewSamples : collectedSamples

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
          initialState={previewStep ? createPreviewInitialState(previewStep) : undefined}
          onCollectSample={async (sample) => {
            const savedSample = await storage.addCumulativeSample(sample)
            storage.addSample(1, savedSample)
            setCollectedSamples((prev) => [...prev, savedSample])
            return savedSample
          }}
          onStateChange={(s) => setCoachingMessage(getMnistStoryExperienceCoachingMessage(s, nickname))}
          onTrainSamples={
            previewStep
              ? async () => new Promise<void>(() => {})
              : async (samples) => {
                  const summary = await trainDenseHead(samples)
                  storage.setTrainSummary(1, summary)
                }
          }
          onComplete={onComplete}
        />
      </div>
      {coachingMessage !== null ? (
        <StoryCharacterDialogueLeft
          characterName="아이"
          characterImageSrc={aiIdleSrc}
        >
          <p className="story-dialogue-text">{coachingMessage}</p>
        </StoryCharacterDialogueLeft>
      ) : null}
    </>
  )
}
