import { useState } from 'react'

import PetGuideCompanion from './PetGuideCompanion'
import type { DatasetItem } from '../utils/datasetLoader'

interface PetLabelingScreenProps {
  stageLabel: string
  title: string
  description: string
  item: DatasetItem | null
  currentIndex: number
  total: number
  disabled: boolean
  onPick: (label: number) => void
}

export default function PetLabelingScreen({
  stageLabel,
  title,
  description,
  item,
  currentIndex,
  total,
  disabled,
  onPick,
}: PetLabelingScreenProps) {
  const displayIndex = total === 0 ? 0 : Math.min(currentIndex + 1, total)
  const progress = total === 0 ? 0 : (displayIndex / total) * 100
  const [failedImagePath, setFailedImagePath] = useState<string | null>(null)
  const imageFailed = item?.path ? failedImagePath === item.path : false

  return (
    <>
      <div className="pet-top pet-labeling-top">
        <span className="pet-stage-badge">{stageLabel}</span>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>

      <div className="pet-labeling-shell">
        <div key={item?.path ?? 'empty'} className="pet-labeling-card">
          <div className="pet-labeling-progress">
            <div className="pet-labeling-progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="pet-labeling-count">{displayIndex} / {total}</span>

          <div className="pet-labeling-image-wrap">
            <div className="pet-pick-frame left">
              <button
                type="button"
                className="pet-pick-side left"
                onClick={() => onPick(1)}
                disabled={disabled || !item}
                aria-label="강아지로 선택"
              >
                <span className="pet-pick-animal dog" />
                <span className="pet-pick-side-label">강아지</span>
              </button>
            </div>

            {item && !imageFailed ? (
              <img
                src={item.path}
                alt="고양이 사진"
                crossOrigin="anonymous"
                className="pet-labeling-image"
                onError={() => setFailedImagePath(item.path)}
              />
            ) : (
              <div className="pet-labeling-empty">
                {disabled ? '이미지가 없습니다' : '이미지 로딩 실패'}
              </div>
            )}

            <div className="pet-pick-frame right">
              <button
                type="button"
                className="pet-pick-side right"
                onClick={() => onPick(0)}
                disabled={disabled || !item}
                aria-label="고양이로 선택"
              >
                <span className="pet-pick-animal cat" />
                <span className="pet-pick-side-label">고양이</span>
              </button>
            </div>
          </div>

          <p className="pet-labeling-note">
            <strong>사진 힌트</strong>
            {item?.note ?? '사진 속 주인공이 누구인지 골라 주세요.'}
          </p>
          <p className="pet-labeling-hint">
            <strong>조작 방법</strong>
            키보드 왼쪽은 강아지, 오른쪽은 고양이예요.
          </p>
        </div>

        <PetGuideCompanion
          tone="green"
          title="아이가 옆에서 볼게"
          message={currentIndex === 0 ? '사진 속 친구가 강아지인지 고양이인지 바로 골라 보자.' : '좋아, 같은 기준으로 계속 골라 보면 AI도 그 기준을 따라 배워.'}
          detail="어려운 말은 잠깐 잊고, 사진 속 주인공만 보자."
        />
      </div>
    </>
  )
}
