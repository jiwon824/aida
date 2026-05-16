import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

import ModuleCard from '@/features/home/components/ModuleCard'
import { HOME_MODE_OPTIONS } from '@/features/home/utils/homeModes'

import './home.css'

const STORY_REPLAY_OPTIONS = [
  { id: 'pet', label: '동물 유치원', path: '/story/PET' },
  { id: 'mnist', label: '우체국', path: '/story/MNIST' },
  { id: 'rag', label: '마을 사무소', path: '/story/RAG' },
] as const

export default function HomePage() {
  const location = useLocation()
  const navigate = useNavigate()
  const locationState = location.state as { fromEnding?: boolean } | null
  const fromEnding = locationState?.fromEnding === true
  const [isStoryReplayOpen, setIsStoryReplayOpen] = useState(false)

  const handleSelectReplay = (path: string) => {
    setIsStoryReplayOpen(false)
    navigate(path)
  }

  return (
    <section className={`select-layout${fromEnding ? ' from-ending' : ''}`}>
      <button
        type="button"
        className="home-story-replay-button"
        onClick={() => setIsStoryReplayOpen(true)}
      >
        ← 스토리 다시 보기
      </button>

      <div className="home-heading">
        <h1>어디로 가볼까?</h1>
      </div>

      <div className="home-mode-options" aria-label="학습 장소 선택">
        {HOME_MODE_OPTIONS.map((mode) => (
          <ModuleCard
            key={mode.id}
            to={mode.to}
            title={mode.title}
            description={mode.description}
            iconSrc={mode.iconSrc}
            tone={mode.tone}
          />
        ))}
      </div>

      {isStoryReplayOpen && (
        <div
          className="home-story-replay-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="다시 보기 스토리 선택"
          onClick={() => setIsStoryReplayOpen(false)}
        >
          <div
            className="home-story-replay-dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 className="home-story-replay-title">어떤 스토리를 다시 볼까?</h2>
            <ol className="home-story-replay-list">
              {STORY_REPLAY_OPTIONS.map((option, index) => (
                <li key={option.id}>
                  <button
                    type="button"
                    className="home-story-replay-option"
                    onClick={() => handleSelectReplay(option.path)}
                  >
                    <span className="home-story-replay-option-index">{index + 1}.</span>
                    <span className="home-story-replay-option-label">{option.label}</span>
                  </button>
                </li>
              ))}
            </ol>
            <button
              type="button"
              className="home-story-replay-close"
              onClick={() => setIsStoryReplayOpen(false)}
            >
              닫기
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
