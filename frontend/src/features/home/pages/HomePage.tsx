import ModuleCard from '@/features/home/components/ModuleCard'
import { HOME_MODE_OPTIONS } from '@/features/home/utils/homeModes'

import './home.css'

export default function HomePage() {
  return (
    <section className="modal-9slice select-layout">
      <div className="label-header">
        <div className="lh-left" />
        <div className="lh-mid">무엇을 해볼까?</div>
        <div className="lh-right" />
      </div>

      <div className="home-mode-options" aria-label="학습 모드 선택">
        {HOME_MODE_OPTIONS.map((mode) => (
          <ModuleCard
            key={mode.id}
            to={mode.to}
            title={mode.title}
          />
        ))}
      </div>
    </section>
  )
}
