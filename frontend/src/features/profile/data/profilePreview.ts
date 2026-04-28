import type { CharacterSummary, MyProfile } from '@/api/user'

export const previewCharacters: CharacterSummary[] = [
  {
    characterId: 1,
    code: 'bear',
    name: '곰',
    imageUrl: '/images/characters/bear.png',
    description: '든든하게 함께하는 친구',
  },
  {
    characterId: 2,
    code: 'rabbit',
    name: '토끼',
    imageUrl: '/images/characters/rabbit.png',
    description: '빠르게 뛰어다니는 친구',
  },
  {
    characterId: 3,
    code: 'cat',
    name: '고양이',
    imageUrl: '/images/characters/cat.png',
    description: '호기심 많은 친구',
  },
]

export const previewProfile: MyProfile = {
  userId: 1,
  nickname: '놀이터친구',
  selectedCharacter: {
    characterId: 2,
    name: '토끼',
    imageUrl: '/images/characters/rabbit.png',
  },
  createdAt: '2026-04-20T09:00:00',
}

export function isProfilePreviewMode() {
  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  return isLocalhost && new URLSearchParams(window.location.search).get('previewAuth') === '1'
}
