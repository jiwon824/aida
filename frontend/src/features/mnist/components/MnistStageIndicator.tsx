import { STAGE_META, STAGE_ORDER, type MnistStageId } from '@/features/mnist/types'

type MnistStageIndicatorProps = {
  currentStage: MnistStageId
  completedStages: Set<MnistStageId>
}

export default function MnistStageIndicator({
  currentStage,
  completedStages,
}: MnistStageIndicatorProps) {
  const currentIndex = STAGE_ORDER.indexOf(currentStage)

  return (
    <div className="mnist-stage-indicator">
      {STAGE_ORDER.map((stageId, index) => {
        const meta = STAGE_META[stageId]
        const isCurrent = stageId === currentStage
        const isDone = completedStages.has(stageId)
        const isLocked = index > currentIndex && !isDone

        let dotClass = 'mnist-stage-dot'
        if (isCurrent) dotClass += ' now'
        else if (isDone) dotClass += ' done'
        else if (isLocked) dotClass += ' locked'

        return (
          <div key={stageId} className="mnist-stage-item">
            <div className={dotClass}>
              {isDone ? '✓' : index + 1}
            </div>
            {isCurrent && (
              <span className="mnist-stage-label">{meta.label}</span>
            )}
          </div>
        )
      })}
    </div>
  )
}
