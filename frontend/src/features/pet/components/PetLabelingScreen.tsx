import { useState } from 'react'

import type { DatasetItem } from '../utils/datasetLoader'
import labelDogImage from '@/assets/images/story/pet/label-dog.webp'
import labelCatImage from '@/assets/images/story/pet/label-cat.webp'
import photoFrameImage from '@/assets/images/story/pet/photo-frame.webp'
import speechBubbleImage from '@/assets/images/story/pet/speech-bubble.webp'
import aiIdle5Image from '@/assets/sprites/characters/ai/ai-idle-5.webp'
import pawIconImage from '@/assets/images/story/pet/animal-paws.webp'
import { useSFX } from '@/features/story/shared/hooks/useSFX'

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
  item,
  currentIndex,
  total,
  disabled,
  onPick,
}: PetLabelingScreenProps) {
  const displayIndex = total === 0 ? 0 : Math.min(currentIndex + 1, total)
  const [failedImagePath, setFailedImagePath] = useState<string | null>(null)
  const imageFailed = item?.path ? failedImagePath === item.path : false
  const { playSFX } = useSFX()

  const handlePick = (label: number) => {
    playSFX('click', false, 0.5)
    setTimeout(() => {
      const isDog = label === 1;
      playSFX(isDog ? 'dog' : 'cat', false, isDog ? 0.8 : 0.4)
    }, 50)
    onPick(label)
  }

  return (
    <div className="pet-labeling-shell pet-labeling-scene-shell">
      <div key={item?.path ?? 'empty'} className="pet-labeling-card pet-labeling-scene-card">
        <div className="pet-labeling-scene-main">
          <button
            type="button"
            className="pet-labeling-scene-choice left"
            onClick={() => handlePick(1)}
            disabled={disabled || !item}
            aria-label="강아지로 선택"
          >
            <img src={labelDogImage} alt="강아지" />
            <span className="pet-labeling-scene-choice-text">강아지</span>
          </button>

          <div className="pet-labeling-scene-frame-wrap">
            <img src={photoFrameImage} alt="" aria-hidden className="pet-labeling-scene-frame" />
            {item && !imageFailed ? (
              <img
                src={item.path}
                alt="분류할 동물 사진"
                crossOrigin="anonymous"
                className="pet-labeling-scene-photo"
                onError={() => setFailedImagePath(item.path)}
              />
            ) : (
              <div className="pet-labeling-empty">
                {disabled ? '이미지를 준비 중이에요.' : '이미지를 불러오지 못했어요.'}
              </div>
            )}
          </div>

          <button
            type="button"
            className="pet-labeling-scene-choice right"
            onClick={() => handlePick(0)}
            disabled={disabled || !item}
            aria-label="고양이로 선택"
          >
            <img src={labelCatImage} alt="고양이" />
            <span className="pet-labeling-scene-choice-text">고양이</span>
          </button>
        </div>

        <p className="pet-labeling-scene-count">
          <img src={pawIconImage} alt="" aria-hidden />
          <strong>{displayIndex}</strong>/{total}
        </p>

        <div className="pet-labeling-scene-bubble-wrap">
          <img src={aiIdle5Image} alt="" aria-hidden className="pet-labeling-scene-guide" />
          <div className="pet-labeling-scene-bubble">
            <img src={speechBubbleImage} alt="" aria-hidden />
            <p>사진 속 동물 친구에게 알맞은 이름표를 골라 주세요!</p>
          </div>
        </div>
      </div>
    </div>
  )
}
