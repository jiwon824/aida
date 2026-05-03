export type GuideTone = 'neutral' | 'mission' | 'hint' | 'success' | 'warning'

export type GuideCharacter = {
  id: 'child-ai'
  name: string
  role: string
}

export const GUIDE_CHARACTER: GuideCharacter = {
  id: 'child-ai',
  name: '아이 안내자',
  role: 'AI 학습 동행자',
}

const toneLabels: Record<GuideTone, string> = {
  neutral: '안내',
  mission: '미션',
  hint: '힌트',
  success: '성공',
  warning: '주의',
}

export function getGuideToneLabel(tone: GuideTone) {
  return toneLabels[tone]
}
