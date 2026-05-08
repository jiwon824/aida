import type { TrainingProgress } from '../hooks/useModel'
import PetGuideCompanion from './PetGuideCompanion'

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
      <div className="pet-training-main">
        <div className="pet-training-copy">
          <span className="pet-stage-badge">AI가 배우는 중</span>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>

        <div className="pet-training-scene" aria-hidden="true">
          <div className="pet-training-cloud one" />
          <div className="pet-training-cloud two" />
          <div className="pet-training-board">
            <strong>{imageCount}장</strong>
            <span>{round === 'round1' ? '첫 기준 만들기' : '다시 보기'}</span>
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