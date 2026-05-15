import { useCallback } from 'react'
import aiSittingSrc from '@/assets/sprites/characters/ai/ai-idle-1.webp'
import step1Image from '@/assets/images/story/pet/step1.webp'
import step2Image from '@/assets/images/story/pet/step2.webp'
import step3Image from '@/assets/images/story/pet/step3.webp'
import mainTitleImage from '@/assets/images/story/pet/main_title.webp'
import speechBubbleImage from '@/assets/images/story/pet/speech-bubble.webp'

interface IntroNote {
  title: string
  tone: 'warm' | 'cool' | 'plain'
  body: string
}

interface PetIntroScreenProps {
  onStart: () => void
  biasedCount: number
  introNotes: IntroNote[]
}

export default function PetIntroScreen({
  onStart,
  biasedCount,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  introNotes: _introNotes,
}: PetIntroScreenProps) {
  const handleStart = useCallback(() => {
    if (!biasedCount) return
    onStart()
  }, [biasedCount, onStart])

  return (
    <div className="pet-intro-content">
      <div className="pet-intro-v2">
        <div className="pet-intro-v2-title-wrap">
          <img className="pet-intro-v2-title-img" src={mainTitleImage} alt="" aria-hidden />
          <span className="pet-intro-v2-title-text" aria-label="동물 분류 AI 체험하기">
            유치원 AI 체험하기
          </span>
        </div>

        <div className="pet-intro-v2-steps" aria-label="체험 단계 안내">
          <img src={step1Image} alt="1단계 이름표 붙이기" />
          <img src={step2Image} alt="2단계 AI 테스트" />
          <img src={step3Image} alt="3단계 왜 틀렸을까?" />
        </div>

        <div className="pet-intro-v2-guide">
          <img className="pet-intro-v2-guide-ai" src={aiSittingSrc} alt="" aria-hidden />
          <div className="pet-intro-v2-guide-bubble-wrap">
            <img className="pet-intro-v2-guide-bubble-art" src={speechBubbleImage} alt="" aria-hidden />
            <p className="pet-intro-v2-guide-text">
              유치원 AI에게 동물을 가르쳐주고, 결과를 생각해보아요!
              <br />
              먼저, <span className="pet-intro-v2-guide-highlight">사진에 알맞은 이름표를 붙여볼까요?</span>
            </p>
            <button
              type="button"
              className="pet-intro-v2-start-btn"
              onClick={handleStart}
              disabled={!biasedCount}
            >
              시작하기
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
