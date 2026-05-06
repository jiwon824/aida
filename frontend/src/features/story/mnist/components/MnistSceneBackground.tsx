import postOfficeBackground from '@/assets/images/story/mnist/story-mnist-post-office-background.webp'
import MnistStoryScenePanel, { type MnistStoryPreviewStep } from './MnistStoryScenePanel'

type MnistSceneBackgroundProps = {
  previewStep?: MnistStoryPreviewStep
}

function getPreviewStepFromUrl(): MnistStoryPreviewStep | undefined {
  if (typeof window === 'undefined') return undefined

  const step = new URLSearchParams(window.location.search).get('mnistStep')
  if (step === 'ready-to-train' || step === 'augmenting') return step
  return undefined
}

export default function MnistSceneBackground({ previewStep }: MnistSceneBackgroundProps) {
  const resolvedPreviewStep = previewStep ?? getPreviewStepFromUrl()

  return (
    <>
      <div
        className="story-mnist-background"
        style={{ backgroundImage: `url(${postOfficeBackground})` }}
        aria-hidden="true"
      />
      {resolvedPreviewStep ? (
        <div className="story-mnist-preview-layer">
          <MnistStoryScenePanel
            onComplete={() => {}}
            previewStep={resolvedPreviewStep}
          />
        </div>
      ) : null}
    </>
  )
}
