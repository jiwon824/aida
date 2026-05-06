import { useMemo, useState } from 'react'

import MnistStoryExperience from '@/features/mnist/components/MnistStoryExperience'
import { createLocalStorageMnistStorage } from '@/features/mnist/storage/localStorageMnistStorage'
import type { MnistSample } from '@/features/mnist/types'
import { trainDenseHead } from '@/features/mnist/utils/mnistTraining'
import { useAuth } from '@/hooks/useAuth'

type MnistStoryScenePanelProps = {
  onComplete: () => void
}

export default function MnistStoryScenePanel({ onComplete }: MnistStoryScenePanelProps) {
  const { user } = useAuth()
  const ownerKey = user ? `user:${user.userId}` : 'dev-local'
  const storage = useMemo(() => createLocalStorageMnistStorage(ownerKey), [ownerKey])
  const [collectedSamples, setCollectedSamples] = useState<MnistSample[]>([])

  return (
    <div className="story-mnist-interaction-layer" data-story-learning-connected="true">
      <MnistStoryExperience
        collectedSamples={collectedSamples}
        onCollectSample={async (sample) => {
          const savedSample = await storage.addCumulativeSample(sample)
          storage.addSample(1, savedSample)
          setCollectedSamples((prev) => [...prev, savedSample])
          return savedSample
        }}
        onTrainSamples={async (samples) => {
          const summary = await trainDenseHead(samples)
          storage.setTrainSummary(1, summary)
        }}
        onComplete={onComplete}
      />
    </div>
  )
}
