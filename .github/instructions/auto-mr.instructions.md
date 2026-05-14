---
name: Auto MR Screenshot Workflow
description: UI 변경이 포함된 MR에서는 로컬 실행 화면을 직접 캡처해 GitLab MR 본문에 첨부하고, 한글 양식으로 정리한다.
applyTo: "frontend/**"
---

# Auto MR Screenshot Workflow

프론트엔드 UI/UX 변경 사항이 포함된 작업에서는 아래 원칙을 우선 적용한다.

## 목적

- 화면 변경 사항을 실제 스크린샷으로 증빙한다.
- MR 본문을 한글 양식으로 일관되게 유지한다.
- 작업용 산출물과 실제 런타임 결과물을 분리한다.

## 실행 원칙

- 특정 도구 이름을 고정 규칙으로 보지 않는다.
- 브라우저 자동화, API, 수동 편집 중 가장 안정적인 방법을 선택한다.
- 중요한 것은 로컬 UI 확인, 스크린샷 첨부, 한글 MR 본문 반영이다.

## UI 변경 MR 체크

0. `git fetch origin dev`로 최신 기준 브랜치를 가져오고, 필요하면 `rebase` 또는 `merge`로 먼저 맞춘다.
1. 로컬 실행 화면을 실제로 확인한다.
2. 스크린샷 파일을 저장한다.
3. GitLab MR 본문에 업로드 이미지 링크를 포함한다.
4. GitLab 기본 템플릿 `.gitlab/merge_request_templates/default.md` 양식을 기본으로 사용한다.

- GitLab 템플릿은 `.gitlab/merge_request_templates/default.md` 또는 `.gitlab/merge_request_templates/auto-mr.md`를 우선 사용한다.

```markdown
## 📄 주요 변경 내용
- 주요 변경 사항 기재

<br>

## 📸 스크린샷 (Screenshots)
- 필요 시 업로드 링크 첨부

<br>

## 🙏 리뷰어에게 (To the Reviewer)
- 리뷰 포인트 기재
```

5. MR 제목은 변경 성격에 맞춰 `feat: ...`, `fix: ...`처럼 짧게 작성한다.
6. 개인 작업용 워크플로우, 로컬 자동화, 프로젝트 외 운영 메모는 MR 제목/본문에 넣지 않는다.

7. MR에는 실제 웹페이지 동작에 필요한 코드와 런타임 자산만 포함한다.
8. raw, preview, reference 같은 작업용 파일은 프로젝트 밖으로 빼거나 ignore 규칙으로 차단한다.
9. 가능하면 테스트, 빌드, 파이프라인 상태까지 확인한 뒤 MR을 마무리한다.

## 적용 메모

- 이 규칙은 UI 변경 증빙이 필요한 프론트엔드 작업에 우선 적용한다.
- 자세한 절차와 예시는 `docs/auto-mr-workflow.md`를 참고한다.