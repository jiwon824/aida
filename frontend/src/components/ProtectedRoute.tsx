import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

export default function ProtectedRoute() {
  const location = useLocation()
  const { user, loading, refreshSession } = useAuth()
  const [checked, setChecked] = useState(Boolean(user))
  const isLocalPreviewBypass =
    (window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost')
    && new URLSearchParams(location.search).get('previewAuth') === '1'

  useEffect(() => {
    if (user || loading || checked || isLocalPreviewBypass) {
      return
    }

    void refreshSession().finally(() => {
      setChecked(true)
    })
  }, [checked, isLocalPreviewBypass, loading, refreshSession, user])

  if (isLocalPreviewBypass) {
    return <Outlet />
  }

  if (loading || !checked) {
    return <section className="app-main">로그인 상태를 확인하고 있어요...</section>
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}
