import { useCallback, useEffect, useState } from 'react'
import aiSittingSrc from '@/assets/sprites/characters/ai/ai-sitting.png'

/* ── 아이 말풍선 대사 (스토리 스크립트 기반) ── */
const AI_BUBBLES = [
  '동보 AI가 자꾸 동물을 헷갈려 하는데, 우리가 도와줄까?',
  '사진에 이름표를 붙이면 AI가 그걸 보고 배운대!',
  '준비됐지? 이름표를 붙여보자!',
]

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
  introNotes,
}: PetIntroScreenProps) {
  const [bubbleIndex, setBubbleIndex] = useState(0)

  /* ── 말풍선 자동 전환 ── */
  useEffect(() => {
    const timer = setInterval(() => {
      setBubbleIndex((prev) => (prev + 1) % AI_BUBBLES.length)
    }, 4000)
    return () => clearInterval(timer)
  }, [])

  const handleBubbleClick = useCallback(() => {
    setBubbleIndex((prev) => (prev + 1) % AI_BUBBLES.length)
  }, [])

  return (
    <>
      {/* ── 내부 콘텐츠 ── */}
      <div className="pet-intro-content">
        {/* 노트 패널 — warm 카드 하나에 세 줄 모아넣기 */}
        <div className="pet-intro-note-panel">
          {introNotes.map((note) => (
            <div key={note.title} className="pet-intro-note-line">
              <span className="pet-intro-note-label">{note.title}</span>
              <span className="pet-intro-note-text">{note.body}</span>
            </div>
          ))}
        </div>

        {/* CTA 버튼 */}
        <div className="pet-intro-cta-area">
          <button
            type="button"
            className="pet-intro-cta-btn"
            onClick={onStart}
            disabled={!biasedCount}
          >
            <span className="pet-intro-cta-label">이름표 붙이기</span>
          </button>
        </div>
      </div>

      {/* ── 아이 캐릭터 + 말풍선 (게시판 좌측, 걸치는 느낌) ── */}
      <div className="pet-intro-ai-companion">
        <div
          className="pet-intro-ai-bubble"
          onClick={handleBubbleClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter') handleBubbleClick() }}
        >
          <p key={bubbleIndex} className="pet-intro-ai-bubble-text">
            {AI_BUBBLES[bubbleIndex]}
          </p>
        </div>
        <img
          className="pet-intro-ai-sprite"
          src={aiSittingSrc}
          alt="안내하는 아이"
        />
      </div>
    </>
  )
}
