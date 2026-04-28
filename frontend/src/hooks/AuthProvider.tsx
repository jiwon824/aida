import { useState } from 'react'
import type { ReactNode } from 'react'
import * as authApi from '@/api/auth'
import type { AuthUser } from '@/api/auth'
import { AuthContext } from '@/hooks/authContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(false)

  const refreshSession = async () => {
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
    void refreshSession()
  }

  const logout = async () => {
    await authApi.logout()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshSession }}>
      {children}
    </AuthContext.Provider>
  )
}
