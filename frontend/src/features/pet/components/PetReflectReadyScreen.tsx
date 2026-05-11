import { useEffect, useState } from 'react'
import botStudy1Image from '@/assets/images/story/pet/bot-study-1.webp'
import botStudy2Image from '@/assets/images/story/pet/bot-study-2.webp'
import botStudy3Image from '@/assets/images/story/pet/bot-study-3.webp'
import botStudy4Image from '@/assets/images/story/pet/bot-study-4.webp'

const BOT_STUDY_FRAMES = [
  botStudy1Image,
  botStudy2Image,
  botStudy3Image,
  botStudy4Image,
] as const

export default function PetReflectReadyScreen() {
  const [frameIndex, setFrameIndex] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % BOT_STUDY_FRAMES.length)
    }, 180)

    return () => window.clearInterval(timer)
  }, [])

  return (
    <section className="pet-reflect-ready-screen" aria-label="결과 확인 준비">
      <div className="pet-reflect-ready-frame-wrap">
        <div className="pet-reflect-ready-card">
          <h2 className="pet-reflect-ready-title">
            우리가 알려준 <span className="accent-orange">사진과 이름표</span>를 바탕으로
            <br />
            유치원 AI가 새로운 친구들을 <span className="accent-green">직접 판단</span>해볼 거예요!
          </h2>
          <p className="pet-reflect-ready-subtitle">유치원 AI가 어떤 기준으로 판단할지 함께 지켜봐요</p>
          <img className="pet-reflect-ready-bot" src={BOT_STUDY_FRAMES[frameIndex]} alt="" aria-hidden />
        </div>
      </div>
    </section>
  )
}
