import { Link, Navigate } from 'react-router-dom'

import { LANDING_ENTRY_OPTIONS } from '@/features/landing/utils/landingEntryOptions'
import { useAuth } from '@/hooks/useAuth'

export default function LandingPage() {
  const { user, loading } = useAuth()

  if (!loading && user) {
    return <Navigate to="/home" replace />
  }

  return (
    <section className="modal-9slice landing-layout">
      <span className="landing-deco deco-bird deco-bird-1" aria-hidden="true" />
      <span className="landing-deco deco-bird deco-bird-2" aria-hidden="true" />
      <span className="landing-deco deco-sheep" aria-hidden="true" />
      <span className="landing-deco deco-cat" aria-hidden="true" />

      <div className="label-header">
        <div className="lh-left" />
        <div className="lh-mid">에이~아이다</div>
        <div className="lh-right" />
      </div>

      <div className="landing-intro">
        <h1 className="landing-title">AI를 이야기로 배우는 마을</h1>
        <p className="landing-lead">처음 왔다면 이야기부터 시작해요.</p>
      </div>

      <div className="landing-actions">
        {LANDING_ENTRY_OPTIONS.map((option) => (
          <Link
            key={option.id}
            to={option.to}
            className={`btn-confirm landing-cta ${option.tone === 'secondary' ? 'amber' : ''}`}
          >
            <span className="ui-icon ui-arrow-right" aria-hidden="true" />
            {option.label}
          </Link>
        ))}
      </div>
    </section>
  )
}
