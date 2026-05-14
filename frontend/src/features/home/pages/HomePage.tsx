import { useLocation } from 'react-router-dom'

import ModuleCard from '@/features/home/components/ModuleCard'
import { HOME_MODE_OPTIONS } from '@/features/home/utils/homeModes'

import './home.css'

export default function HomePage() {
  const location = useLocation()
  const locationState = location.state as { fromEnding?: boolean } | null
  const fromEnding = locationState?.fromEnding === true

  return (
    <section className={`select-layout${fromEnding ? ' from-ending' : ''}`}>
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
    </section>
  )
}
