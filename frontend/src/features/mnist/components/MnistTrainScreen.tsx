import { useState } from 'react'

import { MNIST_AUGMENT_FACTOR, MNIST_TRAIN_EPOCHS } from '@/features/mnist/constants'
import type { MnistMode, MnistSample, MnistTrainSummary } from '@/features/mnist/types'
import { trainDenseHead } from '@/features/mnist/utils/mnistTraining'

const IS_DEV = import.meta.env.DEV

type MnistTrainScreenProps = {
  className?: string
  samples: MnistSample[]
  isRound2: boolean
  mode: MnistMode
  useRound2Design?: boolean
  onComplete: (summary: MnistTrainSummary) => void
}

type TrainState = 'ready' | 'training' | 'done' | 'error'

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
    setTrainState('training')
    setEpochLogs([])
    setErrorMessage('')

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
