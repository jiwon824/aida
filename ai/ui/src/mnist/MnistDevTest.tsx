/*
 * MnistDevTest.tsx
 * MNIST 모델 테스트 UI
 *
 * 흐름:
 *   1. 모델 로드
 *   2. 캔버스에 숫자 그리기
 *   3. 예측
 *   4. 정답 레이블 입력 후 샘플 수집
 *   5. Dense Head 재학습
 *   6. 재학습 후 다시 예측해서 비교
 */

import { useRef, useState, useEffect } from 'react'
import {
  loadModel,
  predict,
  collectSample,
  getSampleCount,
  clearSamples,
  trainDenseHead,
} from './mnistEngine'

const CANVAS_SIZE = 280  // 표시용 280px (모델 입력은 28x28으로 리사이즈)

export default function MnistDevTest() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [status, setStatus] = useState('모델을 먼저 로드하세요')
  const [prediction, setPrediction] = useState<number | null>(null)
  const [selectedLabel, setSelectedLabel] = useState(0)
  const [sampleCount, setSampleCount] = useState(0)
  const [isDrawing, setIsDrawing] = useState(false)
  const [isTraining, setIsTraining] = useState(false)
  const [trainLog, setTrainLog] = useState<string[]>([])

  // 캔버스 초기화 (흰 배경)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)
  }, [])

  // ── 모델 로드 ───────────────────────────────────────────────────────
  async function handleLoadModel() {
    setStatus('모델 로딩 중...')
    try {
      await loadModel('/models/mnist-model/model.json')
      setIsLoaded(true)
      setStatus('모델 로드 완료 — 숫자를 그려보세요')
    } catch (e) {
      setStatus(`로드 실패: ${e}`)
    }
  }

  // ── 그림판: 마우스 이벤트 ───────────────────────────────────────────
  function getPos(e: React.MouseEvent<HTMLCanvasElement>) {
    const rect = canvasRef.current!.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  function handleMouseDown(e: React.MouseEvent<HTMLCanvasElement>) {
    if (!isLoaded) return
    setIsDrawing(true)
    const ctx = canvasRef.current!.getContext('2d')!
    const { x, y } = getPos(e)
    ctx.beginPath()
    ctx.moveTo(x, y)
  }

  function handleMouseMove(e: React.MouseEvent<HTMLCanvasElement>) {
    if (!isDrawing) return
    const ctx = canvasRef.current!.getContext('2d')!
    ctx.lineWidth = 18
    ctx.lineCap = 'round'
    ctx.strokeStyle = 'black'
    const { x, y } = getPos(e)
    ctx.lineTo(x, y)
    ctx.stroke()
  }

  function handleMouseUp() {
    setIsDrawing(false)
  }

  // ── 캔버스 초기화 ───────────────────────────────────────────────────
  function handleClear() {
    const ctx = canvasRef.current!.getContext('2d')!
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)
    setPrediction(null)
  }

  // ── 예측 ────────────────────────────────────────────────────────────
  async function handlePredict() {
    if (!isLoaded || !canvasRef.current) return
    try {
      const result = await predict(canvasRef.current)
      setPrediction(result)
      setStatus(`예측 결과: ${result}`)
    } catch (e) {
      setStatus(`예측 실패: ${e}`)
    }
  }

  // ── 샘플 수집 ───────────────────────────────────────────────────────
  function handleCollect() {
    if (!isLoaded || !canvasRef.current) return
    collectSample(canvasRef.current, selectedLabel)
    const count = getSampleCount()
    setSampleCount(count)
    setStatus(`샘플 ${count}개 수집됨 (정답: ${selectedLabel})`)
    handleClear()
  }

  // ── 샘플 초기화 ─────────────────────────────────────────────────────
  function handleClearSamples() {
    clearSamples()
    setSampleCount(0)
    setStatus('샘플 초기화 완료')
  }

  // ── Dense Head 재학습 ───────────────────────────────────────────────
  async function handleTrain() {
    if (sampleCount === 0) {
      setStatus('먼저 샘플을 수집하세요')
      return
    }
    setIsTraining(true)
    setTrainLog([])
    setStatus('재학습 중...')

    try {
      await trainDenseHead((epoch, loss, acc) => {
        setTrainLog(prev => [
          ...prev,
          `Epoch ${epoch}/10 — loss: ${loss.toFixed(4)}, acc: ${(acc * 100).toFixed(1)}%`,
        ])
      })
      setStatus('재학습 완료! 다시 그려서 예측해보세요')
    } catch (e) {
      setStatus(`재학습 실패: ${e}`)
    } finally {
      setIsTraining(false)
    }
  }

  // ── 렌더링 ──────────────────────────────────────────────────────────
  return (
    <div style={{ padding: '24px', fontFamily: 'sans-serif', maxWidth: '600px' }}>
      <h1>MNIST 테스트</h1>

      {/* 상태 */}
      <p style={{ color: '#555' }}>상태: {status}</p>

      {/* 모델 로드 */}
      <button onClick={handleLoadModel} disabled={isLoaded}>
        {isLoaded ? '✅ 모델 로드됨' : '모델 로드'}
      </button>

      <hr style={{ margin: '16px 0' }} />

      {/* 그림판 */}
      <div>
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          style={{
            border: '2px solid #333',
            cursor: isLoaded ? 'default' : 'not-allowed',
            display: 'block',
          }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />

        <div style={{ marginTop: '8px', display: 'flex', gap: '8px' }}>
          <button onClick={handleClear} disabled={!isLoaded}>지우기</button>
          <button onClick={handlePredict} disabled={!isLoaded}>예측</button>
        </div>

        {prediction !== null && (
          <p style={{ fontSize: '24px', fontWeight: 'bold', marginTop: '8px' }}>
            예측: {prediction}
          </p>
        )}
      </div>

      <hr style={{ margin: '16px 0' }} />

      {/* 샘플 수집 */}
      <div>
        <h3>샘플 수집 (재학습용)</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <label>정답 숫자:</label>
          <select
            value={selectedLabel}
            onChange={e => setSelectedLabel(Number(e.target.value))}
          >
            {Array.from({ length: 10 }, (_, i) => (
              <option key={i} value={i}>{i}</option>
            ))}
          </select>
          <button onClick={handleCollect} disabled={!isLoaded}>
            이 그림 저장
          </button>
          <button onClick={handleClearSamples} disabled={sampleCount === 0}>
            샘플 초기화
          </button>
        </div>
        <p>수집된 샘플: {sampleCount}개</p>
      </div>

      <hr style={{ margin: '16px 0' }} />

      {/* 재학습 */}
      <div>
        <h3>Dense Head 재학습</h3>
        <button onClick={handleTrain} disabled={!isLoaded || isTraining || sampleCount === 0}>
          {isTraining ? '학습 중...' : '재학습 시작'}
        </button>

        {trainLog.length > 0 && (
          <pre style={{
            background: '#f4f4f4',
            padding: '8px',
            marginTop: '8px',
            fontSize: '12px',
            maxHeight: '160px',
            overflowY: 'auto',
          }}>
            {trainLog.join('\n')}
          </pre>
        )}
      </div>
    </div>
  )
}
