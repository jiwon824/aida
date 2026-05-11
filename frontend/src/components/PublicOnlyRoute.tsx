import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { fetchLearningScenarioProgress } from '@/api/learningScenarios'
import { resolvePostLoginDestination } from '@/features/auth/utils/postLoginDestination'
import { useAuth } from '@/hooks/useAuth'

export default function PublicOnlyRoute() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, loading, refreshSession } = useAuth()
  const [checked, setChecked] = useState(Boolean(user))

  useEffect(() => {
    if (user || loading || checked) {
      return
    }

    void refreshSession().finally(() => {
      setChecked(true)
    })
  }, [checked, loading, refreshSession, user])

  useEffect(() => {
    if (!user) {
      return
    }

    let cancelled = false

    void resolvePostLoginDestination(location.state, fetchLearningScenarioProgress).then((nextPath) => {
      if (!cancelled) {
        navigate(nextPath, { replace: true })
      }
    })

    return () => {
      cancelled = true
    }
  }, [location.state, navigate, user])

  if (loading || !checked || user) {
    return <section className="app-main">로그인 상태를 확인하고 있어요...</section>
  }

  return <Outlet />
}
