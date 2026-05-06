import { useState } from 'react'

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
            <button
              type="button"
              className="pet-pick-side left"
              onClick={() => onPick(1)}
              disabled={disabled || !item}
              aria-label="강아지로 라벨링"
            >
              <span className="pet-pick-animal dog" aria-hidden="true" />
              <span className="pet-pick-side-label">강아지</span>
            </button>

            {item && !imageFailed ? (
              <img
                src={item.path}
                alt="라벨링 대상"
                crossOrigin="anonymous"
                className="pet-labeling-image"
                onError={() => setFailedImagePath(item.path)}
              />
            ) : (
              <div className="pet-labeling-empty">
                {item ? '이미지를 불러오지 못했어요. 다음 사진으로 넘어가거나 새로고침해 주세요.' : '이미지를 불러오는 중이에요'}
              </div>
            )}

            <button
              type="button"
              className="pet-pick-side right"
              onClick={() => onPick(0)}
              disabled={disabled || !item}
              aria-label="고양이로 라벨링"
            >
              <span className="pet-pick-animal cat" aria-hidden="true" />
              <span className="pet-pick-side-label">고양이</span>
            </button>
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
      </div>
    </>
  )
}
