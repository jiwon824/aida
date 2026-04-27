import type { CharacterSummary, MyProfile } from '@/api/user'

export const previewCharacters: CharacterSummary[] = [
  {
    characterId: 1,
    code: 'bear',
    name: '곰',
    imageUrl: '/images/characters/bear.png',
    description: '느긋하지만 든든한 기본 친구',
  },
  {
    characterId: 2,
    code: 'rabbit',
    name: '토끼',
    imageUrl: '/images/characters/rabbit.png',
    description: '가볍게 뛰어다니는 호기심 친구',
  },
  {
    characterId: 3,
    code: 'cat',
    name: '고양이',
    imageUrl: '/images/characters/cat.png',
    description: '조용히 관찰하는 집중 친구',
  },
]

export const previewProfile: MyProfile = {
  userId: 1,
  loginId: 'preview01',
  nickname: '농장친구',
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