import type { AuthUser } from '@/api/auth'

export const DEV_AUTH_STORAGE_KEY = 'aida:dev-auth'

export function isLocalDevAuthHost(hostname: string) {
  return hostname === 'localhost' || hostname === '127.0.0.1'
}

export function createDevAuthUser(): AuthUser {
  return {
    userId: -1,
    nickname: '임시 사용자',
    selectedCharacter: {
      characterId: -1,
      name: '아이 안내자',
      imageUrl: '',
    },
  }
}

export function isDevAuthUser(user: AuthUser | null) {
  return user?.userId === -1
}
