import { Link, Navigate } from 'react-router-dom'

import { LANDING_ENTRY_OPTIONS } from '@/features/landing/utils/landingEntryOptions'
import { useAuth } from '@/hooks/useAuth'

import './LandingPage.css'

export default function LandingPage() {
  const { user, loading } = useAuth()

  if (!loading && user) {
    return <Navigate to="/home" replace />
  }

  return (
    <section className="landing-layout" aria-labelledby="landing-title">
      <div className="landing-stage">
        <span className="landing-guide landing-guide-push" aria-hidden="true" />
        <div className="landing-board">
          <div className="landing-sign">
            <h1 id="landing-title" className="landing-title">
              아이다
            </h1>
          </div>

          <div className="landing-copy">
            <p className="landing-lead">AI를 이야기로 배우는 마을</p>
          </div>

          <div className="landing-actions" aria-label="마을 입장 선택">
            {LANDING_ENTRY_OPTIONS.map((option) => (
              <Link
                key={option.id}
                to={option.to}
                className={`landing-cta landing-cta-${option.tone}`}
              >
                {option.label}
              </Link>
            ))}
          </div>
        </div>
        <span className="landing-guide landing-guide-idle" aria-hidden="true" />
      </div>
    </section>
  )
}
