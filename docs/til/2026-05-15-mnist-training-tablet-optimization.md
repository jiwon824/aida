# MNIST 챌린지 학습 속도 — 태블릿 최적화 가이드

> 2026-05-15 / AIDA / 프론트엔드

## 배경

- 현재 챌린지 모드는 사용자 손글씨를 `MNIST_AUGMENT_FACTOR(=51)` 배 증강 후 Dense head 만 fine-tune (`trainDenseHead`)
- 실측: 500장 입력 → 25,500장으로 증강 → 20 epoch → RTX 4070 노트북에서 약 2분
- 태블릿(특히 보급형 안드로이드 / iPad 일반 모델)에서는 같은 작업이 5–20배 느려질 수 있음
- TF.js WebGL backend 가 TF.js 학습과 CSS 컴포지터를 같은 GPU 자원으로 쟁탈 → 더 악화
- 백그라운드 탭/앱 전환 시 브라우저가 학습을 사실상 정지시키므로 사용자 행동 가이드도 필요

## 현재 학습 설정 한눈에 보기

| 항목 | 값 | 파일 |
|---|---|---|
| optimizer | `tf.train.adam(0.0005)` | `frontend/src/features/mnist/utils/mnistTraining.ts:186` |
| epochs | `MNIST_TRAIN_EPOCHS = 20` | `frontend/src/features/mnist/constants.ts:1` |
| augment factor | `MNIST_AUGMENT_FACTOR = 51` | `frontend/src/features/mnist/constants.ts:3` |
| batchSize | `16` | `frontend/src/features/mnist/utils/mnistTraining.ts:219` |
| 학습 범위 | Conv/Pooling 동결, Dense 만 학습 | `frontend/src/features/mnist/utils/mnistTraining.ts:177-183` |
| backend | TF.js 기본(WebGL) | (별도 설정 없음) |

## 데스크탑(RTX 4070) vs 태블릿 추정치

| 하드웨어 | 피크 FP32 | 브라우저 WebGL 실효 | 학습 시간(추정) |
|---|---|---|---|
| RTX 4070 노트북 | ~30 TFLOPS | ~10–15 TFLOPS | 2분 (실측) |
| iPad Pro M4 | ~10 TFLOPS | ~5–7 TFLOPS | 3–5분 |
| iPad Pro/Air M2 | ~7 TFLOPS | ~3–5 TFLOPS | 4–7분 |
| Galaxy Tab S9 | ~3–4 TFLOPS | ~1–1.5 TFLOPS | 8–15분 |
| iPad 일반(9세대) | ~2 TFLOPS | ~0.6 TFLOPS | 15–25분 |
| 보급형 안드로이드 태블릿 | <1 TFLOPS | <300 GFLOPS | 30분+ / OOM 위험 |

> 태블릿이 단순 TFLOPS 비율보다 더 느려지는 이유: 모바일 WebGL 드라이버 오버헤드, LPDDR 메모리 대역폭 한계, 발열 쓰로틀링, 백그라운드 정책, 메모리 한계.

---

## 개선 옵션 (우선순위 순)

### 🥇 1순위 — 상수 변경 한 줄, 즉시 효과

#### A. `batchSize` 16 → 32 또는 64
- 위치: `frontend/src/features/mnist/utils/mnistTraining.ts:219`
- Dense 학습은 batch 가 클수록 GPU 활용률 ↑
- 8GB 이상 태블릿이면 128 도 가능
- **기대 효과: 40–60% 단축**

#### B. `MNIST_AUGMENT_FACTOR` 51 → 20
- 위치: `frontend/src/features/mnist/constants.ts:3`
- 25,500장 → 10,000장 (메모리/시간 모두 절감)
- 정확도 영향: 일반적으로 1–2%p 내외
- **기대 효과: 약 60% 단축**

#### C. `MNIST_TRAIN_EPOCHS` 20 → 10
- 위치: `frontend/src/features/mnist/constants.ts:1`
- Adam(0.0005) Dense head 미세조정은 8–12 epoch 면 보통 수렴
- **기대 효과: 50% 단축**

> A + B + C 동시 적용 시 2분 → **20–30초** 수준 가능

### 🥈 2순위 — 코드 약간 추가

#### D. Early stopping
- `val_loss` 가 3 epoch 동안 개선 안 되면 학습 종료
- 평균 epoch 수 30–50% 절감

```ts
let bestLoss = Infinity
let patience = 0
await model.fit(xs, ys, {
  validationSplit: 0.15,
  callbacks: {
    onEpochEnd: async (epoch, logs) => {
      const valLoss = logs?.val_loss ?? Infinity
      if (valLoss < bestLoss) {
        bestLoss = valLoss
        patience = 0
      } else if (++patience >= 3) {
        model.stopTraining = true
      }
      onProgress?.(epoch + 1, logs?.loss ?? 0, logs?.acc ?? 0)
    },
  },
})
```

#### E. TF.js backend 동적 선택 — WebGPU 우선, WASM 폴백
- 앱 진입점(`main.tsx` 또는 MNIST 진입 시) 1회 호출

```ts
import '@tensorflow/tfjs-backend-webgpu'
import '@tensorflow/tfjs-backend-wasm'

await tf.setBackend('webgpu').catch(() =>
  tf.setBackend('wasm').catch(() => tf.setBackend('webgl'))
)
```

- **WebGPU** (Safari 18+, Chrome 113+, 최신 iPad/Android) : WebGL 대비 1.5–3배
- **WASM SIMD** : 약한 GPU 태블릿에서는 WebGL 보다 빠를 수 있음 (드라이버 우회)

### 🥉 3순위 — 학습 자체보다 UX/안정성

#### F. Screen Wake Lock — 화면 꺼짐 방지
```ts
const wakeLock = await navigator.wakeLock?.request('screen')
// 학습 완료 후
wakeLock?.release()
```

#### G. Visibility 변화 감지 + 경고
```ts
document.addEventListener('visibilitychange', () => {
  if (document.hidden && trainStateRef.current === 'training') {
    // 토스트: "다른 화면으로 가면 학습이 멈춰요!"
  }
})
```

#### H. 학습 안내 메시지에 한 줄 추가
- 위치: `frontend/src/features/mnist/components/MnistTrainScreen.tsx:183`
- 기존: `학습은 수 초에서 수 분이 걸릴 수 있어. 조금만 기다려줘!`
- 권장: `학습은 수 분이 걸릴 수 있어. 화면을 끄지 말고 기다려줘!`

### 🛠️ 4순위 — 메모리/구조 (선택)

#### I. On-the-fly augmentation
- 현재 25,500장을 메모리에 한 번에 올림 → 보급형 태블릿 OOM 위험
- `tf.data.generator()` 로 batch 단위 증강 → 메모리 사용량 1/N

#### J. Web Worker 에서 증강
- 회전/이동/변형 같은 CPU 작업을 워커로 옮기면 메인 스레드(TF.js)와 분리
- 학습 중 UI 가 살아있는 효과도 부수적 이득

---

## 추천 조합

| 시나리오 | 적용 |
|---|---|
| 최소 변경 / 최대 효과 | A + B + C (상수만) |
| 품질 유지 + 단축 | A + C + D |
| 태블릿 시연 안정성 | A + B + F + H |
| 풀패키지 | A + C + D + E + F + G + H |

## 실측·튜닝 절차

1. **현재 설정 baseline 측정** : RTX 4070 와 실제 사용 예정 태블릿에서 각각 학습 시간/정확도 기록
2. **A 적용** : batchSize 만 32 또는 64 로 → 재측정
3. **C 추가** : epochs 10 으로 → 정확도 차이 확인
4. **정확도 무난** : B 도 추가, **떨어지면** B 는 건너뛰고 D(early stopping)로 대체
5. UX 보호(F + H) 는 모든 시나리오에 기본 적용 권장

## GPU 경합 관련 기 적용 사항 (참고)

- 학습(`training`) 단계 동안 챌린지 학습 오버레이의 모든 자손 애니메이션/트랜지션 정지 :
  `frontend/src/features/mnist/pages/mnist.css` 의 `.mnist-train-challenge-overlay.is-static` 룰
- 캐릭터 idle-breathe, 증강 카드 float, 말풍선 등이 TF.js WebGL 과 GPU 컴포지터를 다투지 않도록 보호함
- 이 패치 덕에 GPU 가 거의 TF.js 단독 점유 → 위 1–2순위 효과를 측정할 때 노이즈가 줄어듦

## 참고

- TF.js backend 비교 : <https://www.tensorflow.org/js/guide/platform_environment>
- WebGPU 지원 현황 : <https://caniuse.com/webgpu>
- Screen Wake Lock API : <https://developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API>
