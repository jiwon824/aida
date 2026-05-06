import type { StoryScene } from '../types'

export const MNIST_STORY_SCENES: StoryScene[] = [
  {
    id: 'mnist-s127',
    sourceId: 'S127',
    chapter: 'Ch.02 — 우체국 광장',
    section: '4:30 ~ 5:00 | 도착 + 워니 등장',
    kind: 'stage',
    title: '우체국 앞. 토끼 워니가 편지 더미 옆에서 발을 동동 구르고 있다',
    speaker: '',
    body: '우체국 앞. 토끼 워니가 편지 더미 옆에서 발을 동동 구르고 있다.',
    sceneDescription: '우체국 앞. 토끼 워니가 편지 더미 옆에서 발을 동동 구르고 있다.',
    characters: [],
    nextSceneId: 'mnist-s128',
  },
  {
    id: 'mnist-s128',
    sourceId: 'S128',
    chapter: 'Ch.02 — 우체국 광장',
    section: '4:30 ~ 5:00 | 도착 + 워니 등장',
    kind: 'dialogue',
    title: '워니_아, 안녕! 새로 온 친구지?',
    speaker: '워니',
    body: '아, 안녕! 새로 온 친구지?',
    characters: [
      {
        id: '워니',
        name: '워니',
        position: 'left',
        speaking: true,
      },
    ],
    nextSceneId: 'mnist-s129',
  },
  {
    id: 'mnist-s129',
    sourceId: 'S129',
    chapter: 'Ch.02 — 우체국 광장',
    section: '4:30 ~ 5:00 | 도착 + 워니 등장',
    kind: 'dialogue',
    title: '워니_잘 왔어! 지금 너무 큰일이야.',
    speaker: '워니',
    body: '잘 왔어! 지금 너무 큰일이야.',
    characters: [
      {
        id: '워니',
        name: '워니',
        position: 'left',
        speaking: true,
      },
    ],
    nextSceneId: 'mnist-s130',
  },
  {
    id: 'mnist-s130',
    sourceId: 'S130',
    chapter: 'Ch.02 — 우체국 광장',
    section: '4:30 ~ 5:00 | 도착 + 워니 등장',
    kind: 'dialogue',
    title: '워니_우체국 AI 친구가 손글씨 숫자를 자꾸 헷갈려서 편지가 엉뚱한 곳',
    speaker: '워니',
    body: '우체국 AI 친구가 손글씨 숫자를 자꾸 헷갈려서 편지가 엉뚱한 곳으로 가고 있어!',
    characters: [
      {
        id: '워니',
        name: '워니',
        position: 'left',
        speaking: true,
      },
    ],
    nextSceneId: 'mnist-s131',
  },
  {
    id: 'mnist-s131',
    sourceId: 'S131',
    chapter: 'Ch.02 — 우체국 광장',
    section: '4:30 ~ 5:00 | 도착 + 워니 등장',
    kind: 'dialogue',
    title: '워니_어제는 3번지 편지가 5번지로 갔다니까.',
    speaker: '워니',
    body: '어제는 3번지 편지가 5번지로 갔다니까.',
    characters: [
      {
        id: '워니',
        name: '워니',
        position: 'left',
        speaking: true,
      },
    ],
    nextSceneId: 'mnist-s132',
  },
  {
    id: 'mnist-s132',
    sourceId: 'S132',
    chapter: 'Ch.02 — 우체국 광장',
    section: '4:30 ~ 5:00 | 도착 + 워니 등장',
    kind: 'dialogue',
    title: '아이_한번 시험해볼까?',
    speaker: '아이',
    body: '한번 시험해볼까?',
    characters: [
      {
        id: '아이',
        name: '아이',
        position: 'right',
        speaking: true,
      },
    ],
    nextSceneId: 'mnist-interaction',
  },
  {
    id: 'mnist-interaction',
    sourceId: 'S160',
    chapter: 'Ch.02',
    section: '인터랙션 미니게임 - 우체국 AI 숫자 카드 만들기',
    kind: 'interaction',
    title: '우체국 AI 숫자 카드 만들기',
    speaker: '',
    body: '화면에 나오는 숫자를 보고 손글씨로 써주세요.',
  },
]

export function getInitialMnistStoryScene() {
  return MNIST_STORY_SCENES[0]
}

export function getMnistStoryScene(sceneId: string) {
  return (
    MNIST_STORY_SCENES.find((scene) => scene.id === sceneId) ?? getInitialMnistStoryScene()
  )
}

export function getNextMnistStorySceneId(sceneId: string) {
  return getMnistStoryScene(sceneId).nextSceneId ?? null
}

export function getPreviousMnistStorySceneId(sceneId: string) {
  return MNIST_STORY_SCENES.find((scene) => scene.nextSceneId === sceneId)?.id ?? null
}

export function isMnistStoryInteractionScene(sceneId: string) {
  return sceneId === 'mnist-interaction'
}
