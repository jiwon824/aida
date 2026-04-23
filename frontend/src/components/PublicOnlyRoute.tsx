import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

export default function PublicOnlyRoute() {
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

  if (loading || !checked) {
    return <section className="app-main">로그인 상태를 확인하고 있어요...</section>
  }

  if (user) {
    return <Navigate to="/home" replace />
  }

  return <Outlet />
}