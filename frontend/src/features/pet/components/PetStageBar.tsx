interface PetStageBarStep {
  id: string
  shortLabel: string
  fullLabel: string
}

export type PetStageVisualState = 'todo' | 'now' | 'done'

interface PetStageBarProps {
  steps: PetStageBarStep[]
  currentIndex: number
  statusText: string
  currentChipLabel?: string
  showTrack?: boolean
  getStepState?: (step: PetStageBarStep, index: number) => PetStageVisualState
  onBack: () => void
  onHome: () => void
  canGoBack: boolean
  disabled: boolean
}

export default function PetStageBar({
  steps,
  currentIndex,
  statusText,
  currentChipLabel,
  showTrack = true,
  getStepState,
  onBack,
  onHome,
  canGoBack,
  disabled,
}: PetStageBarProps) {
  return (
    <div className={`pet-stage-shell${showTrack ? '' : ' no-track'}`}>
      <div className="pet-stage-action-left">
        <button
          type="button"
          className="pet-stage-btn primary"
          onClick={onBack}
          disabled={disabled || !canGoBack}
        >
          이전 단계
        </button>
      </div>

      <div className="pet-stage-track-wrap">
        <div className="pet-stage-track-head" aria-live="polite">
          <p className="pet-stage-status">{statusText}</p>
        </div>

        {showTrack ? (
          <div className="pet-stage-track">
            {steps.map((step, index) => {
              const stateClass = getStepState
                ? getStepState(step, index)
                : index === currentIndex ? 'now' : index < currentIndex ? 'done' : 'todo'

              return (
                <div key={step.id} className={`pet-stage-item ${stateClass}`}>
                  <span className="pet-stage-dot" aria-label={`${index + 1}단계`}>
                    {index + 1}
                  </span>
                  <span className="pet-stage-text">{step.shortLabel}</span>
                </div>
              )
            })}
          </div>
        ) : null}

        {showTrack && currentChipLabel ? <p className="pet-stage-current-chip">{currentChipLabel}</p> : null}
      </div>

      <div className="pet-stage-action-right">
        <button
          type="button"
          className="pet-stage-btn ghost utility"
          onClick={onHome}
          disabled={disabled}
        >
          처음으로
        </button>
      </div>
    </div>
  )
}