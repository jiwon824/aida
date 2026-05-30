# Story Workspace Guide

스토리 UI는 시나리오 파트별로 작업 파일을 나눠 충돌을 줄입니다.

대사 데이터 입력과 화면 퍼블리싱 기준은 [Story Publishing Guide](./story-publishing-guide.md)를 따릅니다.

## 폴더 기준

```txt
src/features/story/shared             모든 스토리가 같이 쓰는 공통 UI
src/features/story/intro              입주, 등록, 미션 안내
src/features/story/pet                나미, 동물보호소, 사진 분류 체험
src/features/story/mnist              워니, 우체국, 숫자 카드 체험
src/features/story/rag                호호, 마을사무소, 개인정보 카드 체험
src/features/story/ending             마무리
```

## CSS 기준

```txt
src/features/story/shared/story.css         공통 shell, 전체 화면, 공통 버튼
src/features/story/intro/story-intro.css    intro 전용
src/features/story/pet/story-pet.css        pet 전용
src/features/story/mnist/story-mnist.css    mnist 전용
src/features/story/rag/story-rag.css        rag 전용
src/features/story/ending/story-ending.css  ending 전용
```

## 공통에 두는 것

- 전체 스토리 화면 레이아웃
- 공통 프레임, 대화창, 대사 출력, 선택지
- 다음, 뒤로 같은 공통 버튼
- 모든 파트가 같이 쓰는 타입과 유틸

## 파트별로 두는 것

- 파트 전용 배경, 캐릭터 배치, 연출
- 파트 전용 입력, 선택, 미니게임, 피드백 UI
- 파트에서만 쓰는 CSS

## 충돌 방지 규칙

- `shared`와 `story.css`는 공통 영역입니다. 수정 전 팀에 공유합니다.
- `intro`, `pet`, `mnist`, `rag`, `ending` 담당자는 자기 파트 폴더와 CSS 파일에서 작업합니다.
- 다른 파트 파일은 필요할 때만 수정하고, 커밋 메시지에 이유를 남깁니다.
- 에셋은 `src/assets/images/story/<part>` 또는 `src/assets/sprites/story/<part>`에 둡니다.
- 임시 파일명(`temp`, `new`, `final`, `crop`)은 커밋하지 않습니다.
