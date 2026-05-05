import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { fetchLearningScenarioProgress } from '@/api/learningScenarios'
import { resolvePostLoginDestination } from '@/features/auth/utils/postLoginDestination'
import { LANDING_ENTRY_OPTIONS } from '@/features/landing/utils/landingEntryOptions'
import { useAuth } from '@/hooks/useAuth'

import './LandingPage.css'

export default function LandingPage() {
  const navigate = useNavigate()
  const { user, loading } = useAuth()

  useEffect(() => {
    if (loading || !user) {
      return
    }

    let cancelled = false

    void resolvePostLoginDestination(undefined, fetchLearningScenarioProgress).then((nextPath) => {
      if (!cancelled) {
        navigate(nextPath, { replace: true })
      }
    })

    return () => {
      cancelled = true
    }
  }, [loading, navigate, user])

  if (!loading && user) {
    return <section className="app-main">로그인 상태를 확인하고 있어요...</section>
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
