import { createContext } from 'react'
import type { AuthUser } from '@/api/auth'

export type AuthContextValue = {
  user: AuthUser | null
  loading: boolean
  login: (loginId: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
