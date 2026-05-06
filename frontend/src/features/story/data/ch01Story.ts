import type { StoryScene } from '../types'

export const CH01_SCENES: StoryScene[] = [
  {
    id: 'ch01-intro',
    chapter: 'CH01',
    kind: 'dialogue',
    title: '첫 번째 데이터 상자',
    speaker: '아이',
    body: 'AI가 사진을 보고 판단하려면 먼저 어떤 예시를 배웠는지 살펴봐야 해요.',
    nextSceneId: 'ch01-dataset',
  },
  {
    id: 'ch01-dataset',
    chapter: 'CH01',
    kind: 'mission',
    title: '학습 데이터 관찰',
    speaker: '아이',
    body: '한쪽 데이터 상자에는 비슷한 배경의 고양이가 많이 들어 있어요.',
    mission: '사진 묶음에서 반복되는 배경과 빠진 예시를 찾아보세요.',
    nextSceneId: 'ch01-choice',
  },
  {
    id: 'ch01-choice',
    chapter: 'CH01',
    kind: 'choice',
    title: '어떤 데이터로 학습할까요?',
    speaker: '아이',
    body: 'AI에게 보여줄 학습 데이터를 골라 보세요. 선택에 따라 결과가 달라져요.',
    choices: [
      {
        id: 'biased',
        label: '비슷한 사진만 사용',
        nextSceneId: 'ch01-biased-result',
        feedback: 'AI가 배경까지 정답 단서로 오해할 수 있어요.',
      },
      {
        id: 'balanced',
        label: '다양한 사진 섞기',
        nextSceneId: 'ch01-balanced-result',
        feedback: 'AI가 동물의 특징에 더 집중할 가능성이 커져요.',
      },
    ],
  },
  {
    id: 'ch01-biased-result',
    chapter: 'CH01',
    kind: 'result',
    title: '편향된 결과',
    speaker: '아이',
    body: '비슷한 사진만 배운 AI는 새로운 배경의 사진에서 자주 헷갈렸어요.',
    nextSceneId: 'ch01-wrap',
  },
  {
    id: 'ch01-balanced-result',
    chapter: 'CH01',
    kind: 'result',
    title: '다양한 결과',
    speaker: '아이',
    body: '다양한 사진을 배운 AI는 배경보다 동물의 모양을 더 잘 보려고 했어요.',
    nextSceneId: 'ch01-wrap',
  },
  {
    id: 'ch01-wrap',
    chapter: 'CH01',
    kind: 'result',
    title: 'CH01 정리',
    speaker: '아이',
    body: 'AI의 판단은 학습 데이터의 균형에 영향을 받아요. 다음에는 직접 실험으로 확인해요.',
  },
]

export function getInitialStoryScene() {
  return CH01_SCENES[0]
}

export function getStoryScene(sceneId: string) {
  return CH01_SCENES.find((scene) => scene.id === sceneId) ?? getInitialStoryScene()
}

export function getNextSceneId(sceneId: string, choiceId?: string) {
  const scene = getStoryScene(sceneId)

  if (scene.kind === 'choice' && choiceId) {
    return scene.choices?.find((choice) => choice.id === choiceId)?.nextSceneId ?? null
  }

  return scene.nextSceneId ?? null
}
