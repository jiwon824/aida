import { createContext } from 'react'
import type { AuthUser } from '@/api/auth'

export type AuthContextValue = {
  user: AuthUser | null
  loading: boolean
  login: (nickname: string, password: string) => Promise<void>
  loginAsDevUser: () => void
  logout: () => Promise<void>
  refreshSession: () => Promise<boolean>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
