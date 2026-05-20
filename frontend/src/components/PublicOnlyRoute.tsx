import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { fetchLearningScenarioProgress } from '@/api/learningScenarios'
import { isDevAuthUser } from '@/features/auth/utils/devAuth'
import { resolvePostLoginDestination } from '@/features/auth/utils/postLoginDestination'
import { useAuth } from '@/hooks/useAuth'

export default function PublicOnlyRoute() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, loading, refreshSession } = useAuth()
  // 임시주민(dev auth) 은 실로그인 상태가 아니므로 PublicOnly 가드에서 통과시킨다.
  // → 임시주민 상태에서도 /login 으로 진입 가능 (실제 로그인 폼 노출)
  const isRealAuthenticated = Boolean(user) && !isDevAuthUser(user)
  const [checked, setChecked] = useState(isRealAuthenticated)

  useEffect(() => {
    if (isRealAuthenticated || loading || checked) {
      return
    }

    void refreshSession().finally(() => {
      setChecked(true)
    })
  }, [checked, loading, refreshSession, isRealAuthenticated])

  useEffect(() => {
    if (!isRealAuthenticated) {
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
  }, [location.state, navigate, isRealAuthenticated])

  if (loading || !checked || isRealAuthenticated) {
    return <section className="app-main">로그인 상태를 확인하고 있어요...</section>
  }

  return <Outlet />
}
