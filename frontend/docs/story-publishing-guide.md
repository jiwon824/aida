# Story Publishing Guide

스토리 퍼블리싱 작업자는 이 문서를 기준으로 화면, 대사, 에셋 위치를 맞춥니다.

## 원본과 작업 참고 파일

- 원본 전체 대본 JSON은 `docs/story-onboarding/reference/aida_final_script_scenes_v2.json`입니다.
- 원본은 수정하지 않습니다.
- 파트별 작업 참고 파일은 `docs/story-onboarding/parts/*-scenes.json`입니다.
- `parts` 파일은 원본을 보기 쉽게 나눈 복사본입니다. 런타임에서 직접 import하지 않습니다.
- 실제 화면에 넣을 데이터는 필요한 장면만 `src/features/story/data/`의 파트별 TS 파일로 옮깁니다.

## 파트 범위

```txt
intro   S001-S060  마을 입주, 등록, 미션 안내
pet     S061-S126  동물보호소, 나미, 사진 분류
mnist   S127-S190  우체국, 워니, 숫자 카드
rag     S191-S259  마을사무소, 호호, 자료 카드
ending  S260-S276  마을 광장, 마무리
```

## 라우트와 런타임 데이터 파일명

파트 이름은 route, data, components, CSS, assets, docs에서 같은 이름을 씁니다.

```txt
/story/onboarding  src/features/story/data/onboardingStory.ts
/story/pet         src/features/story/data/petStory.ts
/story/mnist       src/features/story/data/mnistStory.ts
/story/rag         src/features/story/data/ragStory.ts
/story/ending      src/features/story/data/endingStory.ts
```

```ts
export const PET_STORY_SCENES = []
export const MNIST_STORY_SCENES = []
export const RAG_STORY_SCENES = []
export const ENDING_STORY_SCENES = []
```

- `onboardingStory.ts`는 기존 온보딩/입주 흐름을 유지합니다.
- 파트별 파일은 자기 파트의 장면만 export합니다.
- 공통 selector/router 연결은 한 명이 담당하고, 파트 담당자는 자기 data 파일을 만듭니다.
- `parts/*-scenes.json` 전체를 런타임 코드에서 직접 import하지 않습니다.

## 화면 구조

```txt
배경 레이어
캐릭터 레이어
체험 UI 레이어
대화창 레이어
다음/뒤로 버튼
```

- 배경과 캐릭터는 대화창 뒤에 둡니다.
- 대화창이 보일 때는 화면 하단 20-25%를 비워둡니다.
- 입력, 선택, 미니게임은 각 파트 컴포넌트에 둡니다.
- 공통 프레임과 대화창은 `components/shared`를 사용합니다.

## 대사 데이터 입력 기준

런타임 데이터로 옮길 때는 아래 필드를 우선 사용합니다.

```ts
{
  id: 'pet-s061',
  sourceId: 'S061',
  chapter: 'Ch.01',
  kind: 'stage',
  title: '장면 제목',
  speaker: '',
  body: '대사 또는 지문',
  backgroundKey: 'petShelter',
  characters: [],
  nextSceneId: 'pet-s062',
}
```

## kind 기준

```txt
stage        배경, 효과, 전환 지문
dialogue     캐릭터 대사
ui           안내성 UI 또는 상태 표시
interaction  입력, 선택, 미니게임
mission      미션 설명
choice       선택지
result       선택 결과와 피드백
```

## 파트별 작업 위치

```txt
components/intro      intro 전용 UI
components/pet        pet 전용 UI
components/mnist      mnist 전용 UI
components/rag        rag 전용 UI
components/ending     ending 전용 UI

pages/story-intro.css
pages/story-pet.css
pages/story-mnist.css
pages/story-rag.css
pages/story-ending.css
```

## 에셋 위치

```txt
src/assets/images/story/<part>
src/assets/sprites/story/<part>
src/assets/sprites/characters/<name>
```

## 작업 체크리스트

- 내 파트의 `parts/*-scenes.json` 범위를 확인했습니다.
- 필요한 장면만 `src/features/story/data/`로 옮겼습니다.
- 내 파트 컴포넌트와 CSS 파일에서 작업했습니다.
- `shared` 또는 `story.css`를 수정했다면 팀에 공유했습니다.
- 에셋 파일명은 소문자 `kebab-case`입니다.
