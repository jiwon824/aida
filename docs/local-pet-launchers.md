# Local PET Launchers

PET 작업에는 실행 범위가 다른 세 가지 실행기를 사용한다.

| 실행기 | 주소 | 포함 범위 | 충분한 경우 | 부족한 경우 |
| --- | --- | --- | --- | --- |
| `../start-frontend.bat` | `http://localhost:5173` | Vite 프론트엔드만 실행 | 화면 배치, CSS, 컴포넌트 상태, mock 또는 기존 API 없이 볼 수 있는 UI 확인 | 로그인, CSRF, backend DB, PET server embeddings 확인 |
| `start-local-fullstack.bat` | `http://localhost` | nginx, frontend build, backend, postgres, redis, rag 실행 | 로그인/라우팅/API 연결, 일반 로컬 fullstack 확인 | PET S3 메타데이터와 `pet_image_embeddings`가 비어 있으면 학습 API가 4xx로 실패 가능 |
| `start-local-real-pet-fullstack.bat` | `http://localhost/story/pet/intro` | fullstack 실행 후 PET S3 메타데이터 import, 실제 MobileNet 임베딩 생성, mock 임베딩 비활성화 | PET 라벨링 후 실제 임베딩으로 browser classifier 학습이 이어지는지 확인 | 최초 실행이 오래 걸림. S3 자격증명과 Docker가 필요함 |

## 실제 학습 확인 기준

- server는 완성된 모델을 주지 않고, S3 이미지에서 만든 MobileNet feature vector를 `pet_image_embeddings`로 제공한다.
- browser는 그 vector를 받아 TensorFlow.js classifier를 `classifier.fit()`으로 학습한다.
- 따라서 실제 시연과 가까운 확인은 `start-local-real-pet-fullstack.bat`로 실제 `mobilenet_v2:2.1.1` row를 만든 뒤 진행한다.
- `local_mock_mobilenet_v2` row는 API 흐름 확인용이다. 실제 결과 확인용으로 사용하지 않는다.

## 4xx 구분

- 401: 서버 세션 로그인 또는 CSRF 문제다. `previewAuth=1`은 frontend guard만 우회하며 server session을 만들지 않는다.
- 403: 수동 POST에서 CSRF token이 빠졌을 가능성이 높다. frontend `request()` wrapper는 CSRF를 자동 처리한다.
- 422: PET DB seed 문제일 가능성이 높다. `DISPLAY`, `R1_COCOSSD`, `R2_TRAIN1_WEBP`, `R2_TRAIN2_WEBP`, `TEST_WEBP` metadata와 각 source image의 embedding row가 필요하다.

## Progress Bar 보장

- `PetTrainingScreen`은 표시 중인 percent를 이전 표시값보다 낮추지 않는다.
- `progress=null`, 낮은 epoch 재수신, 범위 밖 epoch 값은 모두 0~100 사이로 보정된다.
- round가 바뀌는 경우에만 새 학습 화면으로 보고 0에서 다시 시작한다.
