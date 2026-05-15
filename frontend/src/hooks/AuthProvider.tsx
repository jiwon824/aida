import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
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
  const navigate = useNavigate()
  const refreshSessionRequestRef = useRef<Promise<boolean> | null>(null)
  const refreshSessionGenerationRef = useRef(0)
  const [user, setUser] = useState<AuthUser | null>(() => {
    if (!canUseDevAuth || localStorage.getItem(DEV_AUTH_STORAGE_KEY) !== '1') {
      return null
    }

    return createDevAuthUser()
  })
  const [loading, setLoading] = useState(false)
  const userRef = useRef(user)

  const isDevAuthEnabled = () => canUseDevAuth && localStorage.getItem(DEV_AUTH_STORAGE_KEY) === '1'

  const invalidateRefreshSession = () => {
    refreshSessionGenerationRef.current += 1
    refreshSessionRequestRef.current = null
    setLoading(false)
  }

  useEffect(() => {
    userRef.current = user
  }, [user])

  useEffect(() => {
    const handleUnauthorized = () => {
      if (isDevAuthEnabled()) return
      if (!userRef.current) return

      invalidateRefreshSession()
      setUser(null)
      const from = `${window.location.pathname}${window.location.search}`
      navigate('/login', { replace: true, state: { from: { pathname: from } } })
    }

    window.addEventListener('auth:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate])

  const refreshSession = async () => {
    if (isDevAuthEnabled()) {
      setUser(createDevAuthUser())
      return true
    }

    if (refreshSessionRequestRef.current) {
      return refreshSessionRequestRef.current
    }

    const request = (async () => {
      const requestGeneration = refreshSessionGenerationRef.current
      const thisRequest = refreshSessionRequestRef

      setLoading(true)
      try {
        const res = await authApi.fetchMe()

        if (refreshSessionGenerationRef.current !== requestGeneration) {
          return isDevAuthEnabled()
        }

        if (isDevAuthEnabled()) {
          setUser(createDevAuthUser())
          return true
        }

        if (import.meta.env.DEV && canUseDevAuth && !res.authenticated) {
          try {
            console.log('[DEV] 테스트 계정(asdf/1234) 자동 로그인 시도...');
            const nextUser = await authApi.login('asdf', '1234');
            setUser(nextUser);
            return true;
          } catch (e) {
            console.warn('[DEV] 테스트 계정 자동 로그인 실패:', e);
          }
        }

        setUser(res.authenticated ? res.user : null)
        return res.authenticated
      } catch {
        if (refreshSessionGenerationRef.current !== requestGeneration) {
          return isDevAuthEnabled()
        }

        if (isDevAuthEnabled()) {
          setUser(createDevAuthUser())
          return true
        }

        setUser(null)
        return false
      } finally {
        if (thisRequest === refreshSessionRequestRef) {
          refreshSessionRequestRef.current = null
        }

        if (refreshSessionGenerationRef.current === requestGeneration) {
          setLoading(false)
        }
      }
    })()

    refreshSessionRequestRef.current = request
    return request
  }

  const login = async (nickname: string, password: string) => {
    const nextUser = await authApi.login(nickname, password)
    if (canUseDevAuth) {
      localStorage.removeItem(DEV_AUTH_STORAGE_KEY)
    }

    invalidateRefreshSession()
    setUser(nextUser)
    void refreshSession()
  }

  const loginAsDevUser = () => {
    if (!canUseDevAuth) return

    localStorage.setItem(DEV_AUTH_STORAGE_KEY, '1')
    invalidateRefreshSession()
    setUser(createDevAuthUser())
  }

  const logout = async () => {
    invalidateRefreshSession()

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
