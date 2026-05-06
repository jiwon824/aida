import MnistStoryExperience from '@/features/mnist/components/MnistStoryExperience'

type MnistStoryScenePanelProps = {
  onComplete: () => void
}

export default function MnistStoryScenePanel({ onComplete }: MnistStoryScenePanelProps) {
  return (
    <div className="story-mnist-interaction-layer">
      <MnistStoryExperience onComplete={onComplete} />
    </div>
  )
}
