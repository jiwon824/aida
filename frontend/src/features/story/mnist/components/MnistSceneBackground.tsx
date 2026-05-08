import postOfficeBackground from '@/assets/images/story/mnist/story-mnist-post-office-background.webp'
import MnistDiscoveryHandwritingScene, {
  type MnistDiscoveryPostOfficeAiVariant,
  type MnistDiscoveryHandwritingPhase,
} from './MnistDiscoveryHandwritingScene'
import MnistStoryScenePanel, { type MnistStoryPreviewStep } from './MnistStoryScenePanel'

type MnistSceneBackgroundProps = {
  previewStep?: MnistStoryPreviewStep
  previewDiscovery?: MnistDiscoveryHandwritingPhase
  discoveryResultDigit?: number | null
  discoveryDrawingDataUrl?: string | null
  discoveryShowAction?: boolean
  discoveryPostOfficeAiVariant?: MnistDiscoveryPostOfficeAiVariant
  onDiscoveryComplete?: (predictedDigit?: number, drawingDataUrl?: string) => void
}

function getPreviewStepFromUrl(): MnistStoryPreviewStep | undefined {
  if (typeof window === 'undefined') return undefined

  const step = new URLSearchParams(window.location.search).get('mnistStep')
  if (step === 'ready-to-train' || step === 'augmenting') return step
  return undefined
}

function getDiscoveryPreviewFromUrl(): MnistDiscoveryHandwritingPhase | undefined {
  if (typeof window === 'undefined') return undefined

  const preview = new URLSearchParams(window.location.search).get('mnistDiscovery')
  if (preview === 'pad-intro' || preview === 'write-test') return preview
  if (preview === '1') return 'write-test'
  return undefined
}

export default function MnistSceneBackground({
  previewStep,
  previewDiscovery,
  discoveryResultDigit,
  discoveryDrawingDataUrl,
  discoveryShowAction = true,
  discoveryPostOfficeAiVariant = 'idle',
  onDiscoveryComplete,
}: MnistSceneBackgroundProps) {
  const resolvedPreviewStep = previewStep ?? getPreviewStepFromUrl()
  const resolvedPreviewDiscovery = previewDiscovery ?? getDiscoveryPreviewFromUrl()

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
      ) : resolvedPreviewDiscovery ? (
        <div className="story-mnist-preview-layer">
          <MnistDiscoveryHandwritingScene
            phase={resolvedPreviewDiscovery}
            predictedDigit={discoveryResultDigit}
            drawingDataUrl={discoveryDrawingDataUrl}
            showAction={discoveryShowAction}
            postOfficeAiVariant={discoveryPostOfficeAiVariant}
            onComplete={onDiscoveryComplete ?? (() => {})}
          />
        </div>
      ) : null}
    </>
  )
}
