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
  imageCount: _imageCount,
  progress,
}: PetTrainingScreenProps) {
  const percent = progress ? Math.min(100, Math.round((progress.epoch / progress.totalEpochs) * 100)) : 12
  const accuracy = progress ? Math.round(progress.accuracy * 100) : null

  return (
    <div className={`pet-training-screen ${round}`}>
      <div className="pet-training-main">
        <div className="pet-training-copy">
          <h2>{title}</h2>
          <p>{description}</p>
        </div>

        <div className="pet-training-scene" aria-hidden="true">
          <div className="pet-training-cloud one" />
          <div className="pet-training-cloud two" />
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
              ? `${progress.epoch} / ${progress.totalEpochs}번 살펴보는 중 · 지금은 ${accuracy}% 정도 맞혀요`
              : '사진의 특징을 먼저 살펴보는 중이에요.'}
          </p>
        </div>
      </div>

    </div>
  )
}
