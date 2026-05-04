import ModuleCard from '@/features/home/components/ModuleCard'
import { HOME_MODE_OPTIONS } from '@/features/home/utils/homeModes'

import './home.css'

export default function HomePage() {
  return (
    <section className="modal-9slice select-layout">
      <div className="label-header">
        <div className="lh-left" />
        <div className="lh-mid">어디로 가볼까?</div>
        <div className="lh-right" />
      </div>

      <div className="home-mode-options" aria-label="학습 장소 선택">
        {HOME_MODE_OPTIONS.map((mode) => (
          <ModuleCard
            key={mode.id}
            to={mode.to}
            title={mode.title}
            eyebrow={mode.eyebrow}
            description={mode.description}
            iconLabel={mode.iconLabel}
            tone={mode.tone}
          />
        ))}
      </div>
    </section>
  )
}
