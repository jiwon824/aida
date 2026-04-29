import type { TrainingProgress } from '../hooks/useModel'

interface PetTrainingScreenProps {
  round: 'round1' | 'round2'
  title: string
  description: string
  imageCount: number
  progress: TrainingProgress | null
}

export default function PetTrainingScreen({
  round,
  title,
  description,
  imageCount,
  progress,
}: PetTrainingScreenProps) {
  const percent = progress ? Math.min(100, Math.round((progress.epoch / progress.totalEpochs) * 100)) : 12
  const accuracy = progress ? Math.round(progress.accuracy * 100) : null

  return (
    <div className={`pet-training-screen ${round}`}>
      <div className="pet-training-copy">
        <span className="pet-stage-badge">AI 학습중</span>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>

      <div className="pet-training-scene" aria-hidden="true">
        <div className="pet-training-cloud one" />
        <div className="pet-training-cloud two" />
        <div className="pet-training-board">
          <strong>{imageCount}장</strong>
          <span>{round === 'round1' ? '첫 기준 만들기' : '다시 비교하기'}</span>
        </div>
        <div className="pet-training-sprite cat awake" />
        <div className="pet-training-sprite dog walk" />
        <div className="pet-training-animal chick" />
      </div>

      <div className="pet-training-panel" role="status" aria-live="polite">
        <div className="pet-bar-wrap">
          <div className={`pet-bar ${round === 'round2' ? 'blue' : ''}`} style={{ width: `${percent}%` }} />
        </div>
        <p>
          {progress
            ? `${progress.epoch} / ${progress.totalEpochs}번째 반복 · 현재 정확도 ${accuracy}%`
            : '사진 특징을 미리 살피는 중이에요.'}
        </p>
      </div>
    </div>
  )
}