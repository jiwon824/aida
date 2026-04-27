import {
  CHALLENGE_STAGE_ORDER,
  STAGE_META,
  STAGE_ORDER,
  type MnistMode,
  type MnistStageId,
} from '@/features/mnist/types'

type MnistStageIndicatorProps = {
  currentStage: MnistStageId
  completedStages: Set<MnistStageId>
  mode: MnistMode
}

const CHALLENGE_LABELS: Partial<Record<MnistStageId, string>> = {
  'collect-round2': '도전 데이터 모으기',
  'train-round2': '도전 학습',
  'challenge-result': '정확도 비교',
}

export default function MnistStageIndicator({
  currentStage,
  completedStages,
  mode,
}: MnistStageIndicatorProps) {
  const stageOrder = mode === 'challenge' ? CHALLENGE_STAGE_ORDER : STAGE_ORDER
  const currentIndex = Math.max(0, stageOrder.indexOf(currentStage))

  return (
    <div className="mnist-stage-indicator">
      {stageOrder.map((stageId, index) => {
        const meta = STAGE_META[stageId]
        const isCurrent = stageId === currentStage
        const isDone = completedStages.has(stageId)
        const isLocked = index > currentIndex && !isDone
        const label = mode === 'challenge'
          ? CHALLENGE_LABELS[stageId] ?? meta.label
          : meta.label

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
              <span className="mnist-stage-label">{label}</span>
            )}
          </div>
        )
      })}
    </div>
  )
}
