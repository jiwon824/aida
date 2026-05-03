import AiGuideBubble from '@/components/guide/AiGuideBubble'
import ModuleCard from '@/features/home/components/ModuleCard'
import { HOME_MODE_GROUPS } from '@/features/home/utils/homeModes'

import './home.css'

export default function HomePage() {
  return (
    <section className="modal-9slice select-layout">
      <div className="label-header">
        <div className="lh-left" />
        <div className="lh-mid">학습 모드 선택</div>
        <div className="lh-right" />
      </div>

      <div className="home-mode-groups">
        {HOME_MODE_GROUPS.map((group) => (
          <section className={`home-mode-group ${group.id}`} key={group.id}>
            <div className="home-mode-copy">
              <div>
                <span>{group.description}</span>
                <h2>{group.title}</h2>
              </div>
              <AiGuideBubble
                tone={group.id === 'story' ? 'mission' : 'hint'}
                message={group.guideMessage}
              />
            </div>
            <div className="select-cards-container">
              {group.modes.map((mode) => (
                <ModuleCard
                  key={mode.id}
                  to={mode.to}
                  icon={mode.icon}
                  title={mode.title}
                  description={mode.description}
                  ctaLabel={mode.ctaLabel}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </section>
  )
}
