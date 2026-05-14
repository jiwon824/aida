import type { StoryScene } from '../types'

const ENDING_CHAPTER = '마무리'

export const ENDING_STORY_SCENES: StoryScene[] = [
  {
    id: 'ending-s260',
    sourceId: 'S260',
    chapter: ENDING_CHAPTER,
    section: '9:10 ~ 9:35 | 마을 광장에 모인 친구들',
    kind: 'stage',
    title: '따뜻한 BGM. 마을 광장에 모두 모여 있다.',
    speaker: '',
    body: '따뜻한 BGM. 마을 광장에 모두 모여 있다.',
    nextSceneId: 'ending-s261',
  },
  {
    id: 'ending-s261',
    sourceId: 'S261',
    chapter: ENDING_CHAPTER,
    section: '9:10 ~ 9:35 | 마을 광장에 모인 친구들',
    kind: 'dialogue',
    title: '나미가 고마움을 전한다.',
    speaker: '나미',
    body: '[닉네임]! 너 덕분에 동물보호소가 다시 밝아졌어!',
    characters: [{ id: 'nami', name: '나미', position: 'left', speaking: true, portraitKey: 'namiIdle' }],
    nextSceneId: 'ending-s262',
  },
  {
    id: 'ending-s262',
    sourceId: 'S262',
    chapter: ENDING_CHAPTER,
    section: '9:10 ~ 9:35 | 마을 광장에 모인 친구들',
    kind: 'dialogue',
    title: '나미가 Pet 미션을 돌아본다.',
    speaker: '나미',
    body: 'AI가 한쪽 특징만 보지 않도록, 치우치지 않은 데이터를 보여줘서 고마워.',
    characters: [{ id: 'nami', name: '나미', position: 'left', speaking: true, portraitKey: 'namiIdle' }],
    nextSceneId: 'ending-s263',
  },
  {
    id: 'ending-s263',
    sourceId: 'S263',
    chapter: ENDING_CHAPTER,
    section: '9:10 ~ 9:35 | 마을 광장에 모인 친구들',
    kind: 'dialogue',
    title: '워니가 고마움을 전한다.',
    speaker: '워니',
    body: '[닉네임]! 우리 마을에 와줘서 정말 다행이야.',
    characters: [{ id: 'wonni', name: '워니', position: 'left', speaking: true, portraitKey: 'wonniIdle' }],
    nextSceneId: 'ending-s264',
  },
  {
    id: 'ending-s264',
    sourceId: 'S264',
    chapter: ENDING_CHAPTER,
    section: '9:10 ~ 9:35 | 마을 광장에 모인 친구들',
    kind: 'dialogue',
    title: '워니가 MNIST 미션을 돌아본다.',
    speaker: '워니',
    body: 'AI가 헷갈린 숫자를 다시 배울 수 있게, 필요한 예시를 보완해줘서 고마워.',
    characters: [{ id: 'wonni', name: '워니', position: 'left', speaking: true, portraitKey: 'wonniIdle' }],
    nextSceneId: 'ending-s265',
  },
  {
    id: 'ending-s265',
    sourceId: 'S265',
    chapter: ENDING_CHAPTER,
    section: '9:10 ~ 9:35 | 마을 광장에 모인 친구들',
    kind: 'dialogue',
    title: '호호가 고마움을 전한다.',
    speaker: '호호',
    body: '[닉네임]님 덕분에 마을사무소도 이제 든든해요.',
    characters: [{ id: 'hoho', name: '호호', position: 'left', speaking: true, portraitKey: 'hohoIdle' }],
    nextSceneId: 'ending-s266',
  },
  {
    id: 'ending-s266',
    sourceId: 'S266',
    chapter: ENDING_CHAPTER,
    section: '9:10 ~ 9:35 | 마을 광장에 모인 친구들',
    kind: 'dialogue',
    title: '호호가 RAG 미션을 돌아본다.',
    speaker: '호호',
    body: 'AI가 근거 있는 자료를 보고 답하도록 도와줘서 고마워요.',
    characters: [{ id: 'hoho', name: '호호', position: 'left', speaking: true, portraitKey: 'hohoIdle' }],
    nextSceneId: 'ending-s267',
  },
  {
    id: 'ending-s267',
    sourceId: 'S267',
    chapter: ENDING_CHAPTER,
    section: '9:10 ~ 9:35 | 마을 광장에 모인 친구들',
    kind: 'dialogue',
    title: '카피가 주민 카드를 배달한다.',
    speaker: '카피',
    body: '저도 약속 지켰죠? 주민 카드 배달 완료!',
    characters: [{ id: 'cappy', name: '카피', position: 'left', speaking: true, portraitKey: 'cappyIdle' }],
    nextSceneId: 'ending-s268',
  },
  {
    id: 'ending-s268',
    sourceId: 'S268',
    chapter: ENDING_CHAPTER,
    section: '9:35 ~ 10:00 | 아이의 마지막 안내',
    kind: 'stage',
    title: '아이가 플레이어 옆에 폴짝 선다.',
    speaker: '',
    body: '아이가 플레이어 옆에 폴짝 선다.',
    nextSceneId: 'ending-s269',
  },
  {
    id: 'ending-s269',
    sourceId: 'S269',
    chapter: ENDING_CHAPTER,
    section: '9:35 ~ 10:00 | 아이의 마지막 안내',
    kind: 'dialogue',
    title: '아이가 오늘의 여정을 돌아본다.',
    speaker: '아이',
    body: '오늘 정말 잘했어. 마을이 다시 환해졌지?',
    characters: [{ id: 'ai', name: '아이', position: 'left', speaking: true, portraitKey: 'aiIdle' }],
    nextSceneId: 'ending-s270',
  },
  {
    id: 'ending-s270',
    sourceId: 'S270',
    chapter: ENDING_CHAPTER,
    section: '9:35 ~ 10:00 | 아이의 마지막 안내',
    kind: 'stage',
    title: '잠깐 멈춤. 진심을 담아.',
    speaker: '',
    body: '잠깐 멈춤. 진심을 담아.',
    nextSceneId: 'ending-s271',
  },
  {
    id: 'ending-s271',
    sourceId: 'S271',
    chapter: ENDING_CHAPTER,
    section: '9:35 ~ 10:00 | 아이의 마지막 안내',
    kind: 'dialogue',
    title: '아이가 AI의 한계를 말한다.',
    speaker: '아이',
    body: 'AI는 똑똑하지만, 가끔 틀릴 수도 있어.',
    characters: [{ id: 'ai', name: '아이', position: 'left', speaking: true, portraitKey: 'aiIdle' }],
    nextSceneId: 'ending-s272',
  },
  {
    id: 'ending-s272',
    sourceId: 'S272',
    chapter: ENDING_CHAPTER,
    section: '9:35 ~ 10:00 | 아이의 마지막 안내',
    kind: 'dialogue',
    title: '아이가 답을 그대로 믿지 말라고 안내한다.',
    speaker: '아이',
    body: '그래서 답을 그냥 믿기보다...',
    characters: [{ id: 'ai', name: '아이', position: 'left', speaking: true, portraitKey: 'aiIdle' }],
    nextSceneId: 'ending-s273',
  },
  {
    id: 'ending-s273',
    sourceId: 'S273',
    chapter: ENDING_CHAPTER,
    section: '9:35 ~ 10:00 | 아이의 마지막 안내',
    kind: 'dialogue',
    title: '아이가 배움의 태도를 말한다.',
    speaker: '아이',
    body: '왜 그런 답이 나왔는지 한 번 더 보는 게 중요해.',
    characters: [{ id: 'ai', name: '아이', position: 'left', speaking: true, portraitKey: 'aiIdle' }],
    nextSceneId: 'ending-s274',
  },
  {
    id: 'ending-s274',
    sourceId: 'S274',
    chapter: ENDING_CHAPTER,
    section: '9:35 ~ 10:00 | 아이의 마지막 안내',
    kind: 'stage',
    title: '주민증을 든 플레이어의 모습. 마을 풍경이 환하게 빛난다.',
    speaker: '',
    body: '주민증을 든 플레이어의 모습. 마을 풍경이 환하게 빛난다.',
    nextSceneId: 'ending-s275',
  },
  {
    id: 'ending-s275',
    sourceId: 'S275',
    chapter: ENDING_CHAPTER,
    section: '9:35 ~ 10:00 | 아이의 마지막 안내',
    kind: 'dialogue',
    title: '아이가 마지막 인사를 건넨다.',
    speaker: '아이',
    body: '우리 마을에 와줘서 고마워. 앞으로 잘 지내보자!',
    characters: [{ id: 'ai', name: '아이', position: 'left', speaking: true, portraitKey: 'aiIdle' }],
    nextSceneId: 'ending-s276',
  },
  {
    id: 'ending-s276',
    sourceId: 'S276',
    chapter: ENDING_CHAPTER,
    section: '9:35 ~ 10:00 | 아이의 마지막 안내',
    kind: 'stage',
    title: 'AI가 틀리는 순간, 배움이 시작된다.',
    speaker: '',
    body: 'AI가 틀리는 순간, 배움이 시작된다.',
    nextSceneId: 'ending-s277',
  },
  {
    id: 'ending-s277',
    sourceId: 'S277',
    chapter: ENDING_CHAPTER,
    section: '9:35 ~ 10:00 | ?ê¾©ì” ??ï§ë‰?ï§??ëˆê¶¡',
    kind: 'stage',
    title: 'AI ending logo',
    speaker: '',
    body: 'AI ending logo',
  },
]

export function getInitialEndingStoryScene() {
  return ENDING_STORY_SCENES[0]
}

export function getEndingStoryScene(sceneId: string): StoryScene {
  const scene = ENDING_STORY_SCENES.find((item) => item.id === sceneId)
  if (!scene) throw new Error(`Unknown ending story scene: ${sceneId}`)
  return scene
}

export function getNextEndingStorySceneId(sceneId: string) {
  return getEndingStoryScene(sceneId).nextSceneId ?? null
}

export function getPreviousEndingStorySceneId(sceneId: string) {
  const index = ENDING_STORY_SCENES.findIndex((scene) => scene.id === sceneId)
  if (index <= 0) return null
  return ENDING_STORY_SCENES[index - 1].id
}

export function getEndingStorySceneIdFromDebugStep(debugStep: string | null) {
  if (!debugStep) return null

  const match = debugStep.toLowerCase().match(/^end-(\d+)$/)
  if (!match) return null

  const sceneIndex = Number(match[1]) - 1
  return ENDING_STORY_SCENES[sceneIndex]?.id ?? null
}

export function getEndingDebugStepFromSceneId(sceneId: string) {
  const sceneIndex = ENDING_STORY_SCENES.findIndex((scene) => scene.id === sceneId)
  if (sceneIndex < 0) return null
  return `end-${sceneIndex + 1}`
}

export type EndingStoryTransitionEffect = 'nami-zoom' | 'recap'

export function getEndingStoryTransitionEffect(
  fromSceneId: string,
  toSceneId: string,
): EndingStoryTransitionEffect | null {
  if (fromSceneId === 'ending-s260' && toSceneId === 'ending-s261') return 'nami-zoom'

  if (
    (fromSceneId === 'ending-s262' && toSceneId === 'ending-s263') ||
    (fromSceneId === 'ending-s265' && toSceneId === 'ending-s266') ||
    (fromSceneId === 'ending-s268' && toSceneId === 'ending-s269')
  ) return 'recap'

  return null
}

export function shouldAnimateEndingStoryTransition(fromSceneId: string, toSceneId: string) {
  return getEndingStoryTransitionEffect(fromSceneId, toSceneId) !== null
}
