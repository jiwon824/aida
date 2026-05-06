import ModuleCard from '@/features/home/components/ModuleCard'
import { HOME_MODE_OPTIONS } from '@/features/home/utils/homeModes'

import './home.css'

export default function HomePage() {
  return (
    <section className="modal-9slice select-layout">
      <div className="label-header">
        <div className="lh-left" />
        <div className="lh-mid">오늘은 어디부터 체험해볼까?</div>
        <div className="lh-right" />
      </div>

      <div className="home-intro">
        <p className="home-intro-kicker">아이다 학습 허브</p>
        <h2>같은 마을 테마 안에서 스토리와 실험을 이어서 탐험해요.</h2>
      </div>

      <div className="home-mode-options" aria-label="학습 시작 방법 선택">
        {HOME_MODE_OPTIONS.map((mode) => (
          <ModuleCard
            key={mode.id}
            to={mode.to}
            badge={mode.badge}
            title={mode.title}
            description={mode.description}
          />
        ))}
      </div>
    </section>
  )
}
