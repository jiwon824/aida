import { useState } from 'react'
import type { ReactNode } from 'react'
import * as authApi from '@/api/auth'
import type { AuthUser } from '@/api/auth'
import {
  createDevAuthUser,
  DEV_AUTH_STORAGE_KEY,
  isDevAuthUser,
  isLocalDevAuthHost,
} from '@/features/auth/utils/devAuth'
import { AuthContext } from '@/hooks/authContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const canUseDevAuth =
    typeof window !== 'undefined' && isLocalDevAuthHost(window.location.hostname)
  const [user, setUser] = useState<AuthUser | null>(() => {
    if (!canUseDevAuth || localStorage.getItem(DEV_AUTH_STORAGE_KEY) !== '1') {
      return null
    }

    return createDevAuthUser()
  })
  const [loading, setLoading] = useState(false)

  const refreshSession = async () => {
    if (canUseDevAuth && localStorage.getItem(DEV_AUTH_STORAGE_KEY) === '1') {
      setUser(createDevAuthUser())
      return true
    }

    setLoading(true)
    try {
      const res = await authApi.fetchMe()
      setUser(res.authenticated ? res.user : null)
      return res.authenticated
    } catch {
      setUser(null)
      return false
    } finally {
      setLoading(false)
    }
  }

  const login = async (nickname: string, password: string) => {
    const nextUser = await authApi.login(nickname, password)
    setUser(nextUser)
    if (canUseDevAuth) {
      localStorage.removeItem(DEV_AUTH_STORAGE_KEY)
    }
    void refreshSession()
  }

  const loginAsDevUser = () => {
    if (!canUseDevAuth) return

    localStorage.setItem(DEV_AUTH_STORAGE_KEY, '1')
    setUser(createDevAuthUser())
  }

  const logout = async () => {
    if (canUseDevAuth) {
      localStorage.removeItem(DEV_AUTH_STORAGE_KEY)
    }

    if (!isDevAuthUser(user)) {
      await authApi.logout()
    }

    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, loginAsDevUser, logout, refreshSession }}>
      {children}
    </AuthContext.Provider>
  )
}
