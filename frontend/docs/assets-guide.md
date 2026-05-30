# Assets Guide

에셋은 찾기 쉬운 위치에 두고, 파일명은 소문자 `kebab-case`로 통일합니다.

스토리 UI 작업 위치와 충돌 방지 규칙은 [Story Workspace Guide](./story-workspace-guide.md)를 따릅니다.

## 위치 규칙

```txt
src/assets/images/common          공통 이미지, UI 프레임, 버튼, 배경
src/assets/images/story/<part>    스토리 파트 전용 이미지
src/assets/images/advanced/<mode> 심화모드 전용 이미지

src/assets/sprites/common         여러 화면에서 쓰는 공통 스프라이트
src/assets/sprites/characters/<name>
                                  캐릭터 시트, crop 프레임, 캐릭터 전용 이미지
src/assets/sprites/story/<part>   스토리 파트 전용 스프라이트
src/assets/sprites/advanced/<mode>
                                  심화모드 전용 스프라이트

public/data                       런타임 URL로 불러오는 학습 데이터
public/models                     런타임 URL로 불러오는 모델 파일
```

## 스토리 파트

```txt
story/intro   마을 입주, 등록, 미션 안내
story/pet     동물보호소, 나미, 사진 분류
story/mnist   우체국, 워니, 숫자 카드
story/rag     마을사무소, 호호, 개인정보 카드
story/ending  마을 광장, 마무리
```

## 파일명 규칙

```txt
<target>-<state>.webp
<target>-<state>-<frame>.webp
<target>-<action>-sheet.webp
<mode>-<scene>-<role>.webp
<ui-type>-<color>-<state>.webp
```

예시:

```txt
ai-idle.webp
ai-idle-1.webp
cappy-run-3.webp
cappy-sheet.webp
hoho-talking.webp
story-pet-shelter-background.webp
advanced-mnist-helper-idle.webp
button-yellow-default.webp
```

## 판단 기준

- 캐릭터 관련이면 `sprites/characters/<name>`에 둡니다.
- 스토리 특정 파트에서만 쓰면 `story/<part>`에 둡니다.
- 심화모드에서만 쓰면 `advanced/<mode>`에 둡니다.
- 두 화면 이상에서 쓰면 `common`에 둡니다.
- `crop`, `temp`, `new`, `final` 같은 임시 폴더나 임시 파일명은 커밋하지 않습니다.


- ?? ?? ?????? ????? ??? ????? `lossless WebP`? ?????.
- ?? PNG ??? ??? ? ???, ????? ?? ??? `.webp`? ???? ????.
