/**
 * MNIST 재학습 화면
 *
 * Dense Head 재학습을 실행하고 에폭별 진행 상황을 표시한다.
 *
 * 사용처: ④ 1차 재학습, ⑧ 2차 재학습
 */

import { useState } from 'react'

import { MNIST_AUGMENT_FACTOR, MNIST_TRAIN_EPOCHS } from '@/features/mnist/constants'
import type { MnistSample, MnistTrainSummary } from '@/features/mnist/types'
import { trainDenseHead } from '@/features/mnist/utils/mnistTraining'

const IS_DEV = import.meta.env.DEV

type MnistTrainScreenProps = {
  samples: MnistSample[]
  isRound2: boolean
  onComplete: (summary: MnistTrainSummary) => void
}

type TrainState = 'ready' | 'training' | 'done' | 'error'

type EpochLog = {
  epoch: number
  loss: number
  accuracy: number
}

export default function MnistTrainScreen({
  samples,
  isRound2,
  onComplete,
}: MnistTrainScreenProps) {
  const [trainState, setTrainState] = useState<TrainState>('ready')
  const [epochLogs, setEpochLogs] = useState<EpochLog[]>([])
  const [summary, setSummary] = useState<MnistTrainSummary | null>(null)
  const [errorMessage, setErrorMessage] = useState('')

  const currentEpoch = epochLogs.length
  const progressPercent = (currentEpoch / MNIST_TRAIN_EPOCHS) * 100

  const handleDevComplete = () => {
    const result: MnistTrainSummary = {
      sampleCount: samples.length,
      epochs: 0,
      finalLoss: 0,
      finalAccuracy: 0,
      valAccuracy: 0,
      testAccuracy: null,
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
      const result = await trainDenseHead(samples, (epoch, loss, accuracy) => {
        setEpochLogs((prev) => [...prev, { epoch, loss, accuracy }])
      })

      setSummary(result)
      setTrainState('done')
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : '학습 중 오류가 발생했습니다.')
      setTrainState('error')
    }
  }

  return (
    <div className="mnist-center-screen">
      <div className="mnist-panel mnist-train-panel">
        <h2>
          {isRound2 ? '🧠 2차 재학습' : '🧠 1차 재학습'}
        </h2>
        <h3 className="mnist-train-subtitle">AI가 데이터를 열심히 짚어보는 중입니다... 🧐</h3>

        {trainState === 'ready' && (
          <>
            <div className="mnist-note-card">
              <p>
                수집한 {samples.length}장을 <strong>{MNIST_AUGMENT_FACTOR}배로 늘려</strong> {samples.length * MNIST_AUGMENT_FACTOR}장으로 AI를 가르칠 거예요!
                <br />
                회전, 이동, 크기 변환으로 다양한 모습을 미리 보여준답니다 🪄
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
              AI가 열심히 생각하고 있어요! ({progressPercent.toFixed(0)}%)
            </p>
          </>
        )}

        {trainState === 'done' && summary && (
          <>
            <div className="mnist-note-card mnist-train-complete">
              <p>🎉 학습 완료!</p>
              <p>
                {summary.sampleCount}장의 데이터로 {summary.epochs}번 학습했어요.
              </p>
              <p>
                최종 정확도: <strong>{((summary.testAccuracy ?? summary.finalAccuracy) * 100).toFixed(1)}%</strong>
              </p>
            </div>
            <button
              type="button"
              className="btn-confirm mnist-next-button"
              onClick={() => onComplete(summary)}
            >
              재테스트하러 가기 →
            </button>
          </>
        )}

        {trainState === 'error' && (
          <>
            <div className="mnist-note-card">
              <p>❌ {errorMessage}</p>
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
