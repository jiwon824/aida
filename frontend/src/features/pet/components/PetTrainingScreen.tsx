import { useEffect, useState } from 'react'

import type { TrainingProgress } from '../hooks/useModel'

export function getTrainingProgressPercent(progress: TrainingProgress | null): number {
  if (!progress || progress.totalEpochs <= 0) {
    return 0
  }

  const rawPercent = Math.round((progress.epoch / progress.totalEpochs) * 100)
  return Math.max(0, Math.min(100, rawPercent))
}

export function getNextTrainingDisplayPercent(previousPercent: number, progress: TrainingProgress | null): number {
  if (!progress) {
    return previousPercent
  }

  return Math.max(previousPercent, getTrainingProgressPercent(progress))
}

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
  const percent = getTrainingProgressPercent(progress)
  const [displayPercent, setDisplayPercent] = useState(percent)

  useEffect(() => {
    setDisplayPercent(0)
  }, [round])

  useEffect(() => {
    setDisplayPercent((previous) => getNextTrainingDisplayPercent(previous, progress))
  }, [percent, progress])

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
          <div className={`pet-bar-wrap ${progress ? 'is-determinate' : 'is-indeterminate'}`}>
            {!progress && <div className={`pet-bar-indeterminate ${round === 'round2' ? 'blue' : ''}`} />}
            <div
              className={`pet-bar ${round === 'round2' ? 'blue' : ''}`}
              style={{ width: `${displayPercent}%` }}
            />
          </div>
          <p>
            {progress
              ? `유치원 AI가 사진을 ${progress.epoch}번째 다시 보며 특징을 배우고 있어요.`
              : '유치원 AI가 사진을 보며 강아지와 고양이의 특징을 배우고 있어요.'}
          </p>
        </div>
      </div>

    </div>
  )
}
