import { useMemo, useState } from 'react'

import aiIdleSrc from '@/assets/sprites/characters/ai/ai-idle-1.webp'
import postOfficeBotPixelSuccess1Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_success_1.webp'
import postOfficeBotPixelSuccess2Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_success_2.webp'
import postOfficeBotPixelSuccess3Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_success_3.webp'
import postOfficeBotPixelSuccess4Src from '@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_success_4.webp'
import { MNIST_AUGMENT_FACTOR, MNIST_TRAIN_EPOCHS } from '@/features/mnist/constants'
import { SampleThumbnail } from '@/features/mnist/components/MnistSampleGallery'
import type { MnistMode, MnistSample, MnistTrainSummary } from '@/features/mnist/types'
import {
  createAugmentPreviewSamples,
  createDigitFontSample,
} from '@/features/mnist/utils/mnistAugmentationPreview'
import { trainDenseHead } from '@/features/mnist/utils/mnistTraining'

const IS_DEV = import.meta.env.DEV
const AUGMENT_VARIANT_KINDS = ['spin', 'stretch', 'twist'] as const

const postOfficeBotSuccessFrames = [
  postOfficeBotPixelSuccess1Src,
  postOfficeBotPixelSuccess2Src,
  postOfficeBotPixelSuccess3Src,
  postOfficeBotPixelSuccess4Src,
]

type MnistTrainScreenProps = {
  className?: string
  samples: MnistSample[]
  isRound2: boolean
  mode: MnistMode
  useRound2Design?: boolean
  onComplete: (summary: MnistTrainSummary) => void
  onBack?: () => void
}

type TrainState = 'ready' | 'augmenting-intro' | 'training' | 'done' | 'error'

const AUGMENT_INTRO_DURATION_MS = 4000

type EpochLog = {
  epoch: number
  loss: number
  accuracy: number
}

export default function MnistTrainScreen({
  className = '',
  samples,
  isRound2,
  mode,
  useRound2Design = false,
  onComplete,
  onBack,
}: MnistTrainScreenProps) {
  const [trainState, setTrainState] = useState<TrainState>('ready')
  const [epochLogs, setEpochLogs] = useState<EpochLog[]>([])
  const [summary, setSummary] = useState<MnistTrainSummary | null>(null)
  const [errorMessage, setErrorMessage] = useState('')

  const currentEpoch = epochLogs.length
  const progressPercent = (currentEpoch / MNIST_TRAIN_EPOCHS) * 100
  const title = mode === 'challenge' && !useRound2Design
    ? '도전 학습'
    : isRound2 ? '2차 재학습' : '1차 재학습'

  const handleDevComplete = () => {
    const result: MnistTrainSummary = {
      sampleCount: samples.length,
      epochs: 0,
      finalLoss: 0,
      finalAccuracy: 0,
      valAccuracy: 0,
      testAccuracy: null,
      accuracy: null,
      trainedAt: Date.now(),
    }
    setSummary(result)
    setTrainState('done')
  }

  const handleStartTraining = async () => {
    setEpochLogs([])
    setErrorMessage('')

    // 챌린지 모드: 증강 애니메이션이 TF.js 학습(GPU)와 동시에 돌면 컴포지터가 버벅임.
    // 인트로(3.5초)는 애니메이션만 풀로 재생 → 이후 카드들을 paused로 멈추고 학습 시작.
    if (mode === 'challenge') {
      setTrainState('augmenting-intro')
      await new Promise((resolve) => window.setTimeout(resolve, AUGMENT_INTRO_DURATION_MS))
    }

    setTrainState('training')

    try {
      const result = await trainDenseHead(samples, {
        onProgress: (epoch, loss, accuracy) => {
          setEpochLogs((prev) => [...prev, { epoch, loss, accuracy }])
        },
        includeExternalSamples: false,
      })

      setSummary(result)
      setTrainState('done')
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : '학습 중 오류가 발생했어요. 다시 시도해 주세요.')
      setTrainState('error')
    }
  }

  const augmentBaseSample = useMemo<MnistSample | null>(() => {
    if (mode !== 'challenge') return null
    const baseDigit = samples[0]?.label ?? 9
    return createDigitFontSample(baseDigit, 'Ownglyph wiseelist', {
      id: `train-augment-base-${baseDigit}`,
      label: baseDigit,
    })
  }, [mode, samples])

  const augmentVariantSamples = useMemo(
    () => (augmentBaseSample ? createAugmentPreviewSamples(augmentBaseSample) : []),
    [augmentBaseSample],
  )

  if (mode === 'challenge') {
    // ready 상태만 패널 표시. 나머지는 모두 풀스크린 다크 오버레이로.
    if (trainState === 'ready') {
      return (
        <div className={['mnist-train-challenge', className].filter(Boolean).join(' ')}>
          <div className="mnist-train-challenge-stage">
            <div className="mnist-train-challenge-idle" aria-hidden="true">
              <img
                className="mnist-train-challenge-idle-frame"
                src={aiIdleSrc}
                alt=""
              />
            </div>
          </div>

          <div className="mnist-train-challenge-actions">
            <button
              type="button"
              className="mnist-train-challenge-back"
              onClick={onBack}
              disabled={!onBack}
            >
              뒤로가기
            </button>
            <button
              type="button"
              className="mnist-train-challenge-start"
              onClick={handleStartTraining}
              disabled={samples.length === 0}
            >
              학습하기
            </button>
            {IS_DEV && (
              <button
                type="button"
                className="mnist-train-challenge-dev"
                onClick={handleDevComplete}
              >
                개발용 학습 완료 처리
              </button>
            )}
          </div>
        </div>
      )
    }

    return (
      <div
        className="mnist-train-challenge-overlay"
        role="dialog"
        aria-modal="true"
        aria-label={
          trainState === 'done'
            ? '학습 완료'
            : trainState === 'error'
              ? '학습 오류'
              : 'AI가 손글씨 데이터를 다양하게 늘리는 중'
        }
      >
        {(trainState === 'augmenting-intro' || trainState === 'training') &&
          augmentBaseSample && (
            <>
              <div className="mnist-train-challenge-overlay-stage">
                <aside className="mnist-train-challenge-overlay-guide" aria-hidden="true">
                  <div className="mnist-train-challenge-overlay-bubble">
                    {trainState === 'augmenting-intro'
                      ? '글씨를 돌리고, 늘리고, 옮긴 것도 같이 알려주자!'
                      : '학습은 수 초에서 수 분이 걸릴 수 있어. 조금만 기다려줘!'}
                  </div>
                  <img
                    className="mnist-train-challenge-overlay-character"
                    src={aiIdleSrc}
                    alt=""
                  />
                </aside>

                <div
                  className={`mnist-train-challenge-overlay-augment${trainState === 'training' ? ' is-static' : ''}`}
                >
                  <div className="mnist-story-augment-mega-stage">
                    <div className="mnist-story-augment-original-card">
                      <span className="mnist-story-augment-original-label">원본</span>
                      <SampleThumbnail sample={augmentBaseSample} size={140} />
                    </div>
                    {augmentVariantSamples.map((sample, index) => {
                      const kind = AUGMENT_VARIANT_KINDS[index] ?? 'spin'
                      return (
                        <div
                          key={sample.id ?? `train-augment-variant-${index}`}
                          className={`mnist-story-augment-mega-card variant-${index + 1} kind-${kind}`}
                        >
                          <SampleThumbnail sample={sample} size={92} />
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>

              {trainState === 'training' && (
                <div className="mnist-train-challenge-overlay-progress" aria-live="polite">
                  <div className="mnist-train-challenge-overlay-progress-bar">
                    <div
                      className="mnist-train-challenge-overlay-progress-fill"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <p className="mnist-train-challenge-overlay-progress-status">
                    AI가 데이터를 반복해서 보고 있어요. ({progressPercent.toFixed(0)}%)
                  </p>
                </div>
              )}
            </>
          )}

        {trainState === 'done' && summary && (
          <div className="mnist-train-challenge-overlay-result">
            <div
              className="mnist-train-challenge-overlay-bot mnist-story-postoffice-sprite is-success"
              aria-hidden="true"
            >
              {postOfficeBotSuccessFrames.map((source, index) => (
                <img
                  key={source}
                  className={`mnist-story-postoffice-sprite-frame frame-${index + 1}`}
                  src={source}
                  alt=""
                />
              ))}
            </div>
            <p className="mnist-train-challenge-overlay-result-message">
              학습이 끝났어요!
            </p>
            <button
              type="button"
              className="mnist-train-challenge-overlay-action"
              onClick={() => onComplete(summary)}
            >
              결과 확인하기
            </button>
          </div>
        )}

        {trainState === 'error' && (
          <div className="mnist-train-challenge-overlay-result">
            <p className="mnist-train-challenge-error">{errorMessage}</p>
            <button
              type="button"
              className="mnist-train-challenge-overlay-action"
              onClick={handleStartTraining}
            >
              다시 시도
            </button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className={['mnist-center-screen', className].filter(Boolean).join(' ')}>
      <div className="mnist-panel mnist-train-panel">
        <h2>{title}</h2>
        <h3 className="mnist-train-subtitle">AI가 데이터를 살펴보며 숫자 판단 기준을 다시 배우는 중이에요.</h3>

        {trainState === 'ready' && (
          <>
            <div className="mnist-note-card">
              <p>
                수집한 {samples.length}장을 <strong>{MNIST_AUGMENT_FACTOR}배로 늘려</strong> {samples.length * MNIST_AUGMENT_FACTOR}장으로 AI를 가르칠 거예요.
                <br />
                위치를 조금 옮기고, 회전하거나 굵기를 바꾼 예시를 함께 만들어 다양한 손글씨를 배울 수 있게 해요.
              </p>
            </div>
            <button
              type="button"
              className="btn-confirm mnist-next-button"
              onClick={handleStartTraining}
              disabled={samples.length === 0}
            >
              학습 시작!
            </button>
            {IS_DEV && (
              <button
                type="button"
                className="btn-confirm blue mnist-next-button"
                onClick={handleDevComplete}
              >
                개발용 학습 완료 처리
              </button>
            )}
          </>
        )}

        {trainState === 'training' && (
          <>
            <div className="mnist-progress-bar-wrapper">
              <div
                className="mnist-progress-bar-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="mnist-train-status">
              AI가 데이터를 반복해서 보고 있어요. ({progressPercent.toFixed(0)}%)
            </p>
          </>
        )}

        {trainState === 'done' && summary && (
          <>
            <div className="mnist-note-card mnist-train-complete">
              <p>학습이 끝났어요.</p>
              <p>
                {summary.sampleCount}장의 데이터로 {summary.epochs}번 학습했어요.
              </p>
              <p>
                정확도: <strong>{(((summary.accuracy ?? summary.testAccuracy ?? summary.finalAccuracy) ?? 0) * 100).toFixed(1)}%</strong>
              </p>
            </div>
            <button
              type="button"
              className="btn-confirm mnist-next-button"
              onClick={() => onComplete(summary)}
            >
              결과 확인하기
            </button>
          </>
        )}

        {trainState === 'error' && (
          <>
            <div className="mnist-note-card">
              <p>{errorMessage}</p>
            </div>
            <button
              type="button"
              className="btn-confirm mnist-next-button"
              onClick={handleStartTraining}
            >
              다시 시도
            </button>
          </>
        )}
      </div>
    </div>
  )
}
