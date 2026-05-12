import { useEffect, useState } from 'react'

import type { TrainingProgress } from '../hooks/useModel'
import PetGuideCompanion from './PetGuideCompanion'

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
  const accuracy = progress ? Math.round(progress.accuracy * 100) : null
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
              ? `${progress.epoch} / ${progress.totalEpochs}번 살펴보는 중 · 지금은 ${accuracy}% 정도 맞혀요`
              : '사진의 특징을 먼저 살펴보는 중이에요.'}
          </p>
        </div>
      </div>

      <PetGuideCompanion
        tone={round === 'round1' ? 'warm' : 'blue'}
        title="아이가 설명할게"
        message={round === 'round1' ? '방금 네가 고른 사진들을 보면서 AI가 첫 기준을 만들고 있어.' : '이번에는 더 여러 모습의 사진을 보고, 헷갈리던 부분을 다시 살펴보고 있어.'}
        detail="잠깐 기다리면 바로 시험 결과를 보여 줄게."
      />
    </div>
  )
}
