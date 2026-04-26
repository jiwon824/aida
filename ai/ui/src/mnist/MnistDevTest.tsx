/*
 * MnistDevTest.tsx
 * MNIST 모델 테스트 UI
 *
 * 흐름:
 *   1. 모델 로드 (이전 세션 샘플 + 가중치 자동 복원)
 *   2. 캔버스에 숫자 그리기
 *   3. 예측
 *   4. 정답 라벨 선택 후 샘플 저장 (IndexedDB 누적)
 *   5. 샘플 수정 모달에서 잘못된 샘플 제거
 *   6. Dense Head 재학습 (base Dense 리셋 → 전체 누적 샘플 학습)
 *   7. 정확도 측정 (공통 테스트셋 1,000장)
 */

import { useRef, useState, useEffect } from 'react'
import {
  loadModel,
  predict,
  collectSample,
  getSampleCount,
  getSamplePreviews,
  removeSamples,
  clearSavedSamples,
  trainDenseHead,
  evaluateAccuracy,
  clearWeightsFromLocal,
} from './mnistEngine'
import { request, ApiError } from '../api/client'

type AuthUser = { userId: number; loginId: string; nickname: string }
type AuthMeResponse = { authenticated: boolean; user: AuthUser | null }

const CANVAS_SIZE = 280

export default function MnistDevTest() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [restoredFromLocal, setRestoredFromLocal] = useState(false)
  const [status, setStatus] = useState('모델을 먼저 로드하세요')
  const [prediction, setPrediction] = useState<{ digit: number; confidence: number } | null>(null)
  const [selectedLabel, setSelectedLabel] = useState<number>(0)
  const [sampleCount, setSampleCount] = useState(0)
  const [samplePerLabel, setSamplePerLabel] = useState<number[]>(Array(10).fill(0))
  const [isDrawing, setIsDrawing] = useState(false)
  const [isTraining, setIsTraining] = useState(false)
  const [isEvaluating, setIsEvaluating] = useState(false)
  const [trainLog, setTrainLog] = useState<string[]>([])
  const [accuracy, setAccuracy] = useState<number | null>(null)

  // 로그인 (테스트용 — ai/ui 환경에서 직접 인증)
  const [authUser, setAuthUser] = useState<AuthUser | null>(null)
  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const [authBusy, setAuthBusy] = useState(false)

  // 샘플 수정 모달
  const [showModal, setShowModal] = useState(false)
  const [activeModalTab, setActiveModalTab] = useState(0)
  const [pendingRemovals, setPendingRemovals] = useState<Set<number>>(new Set())
  const [modalPreviews, setModalPreviews] = useState<{ index: number; label: number; imageUrl: string }[]>([])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)
  }, [])

  // ── 인증 ────────────────────────────────────────────────────────────
  // 페이지 로드 시 세션 유효한지 확인 (이미 로그인돼있으면 자동 복원)
  useEffect(() => {
    request<AuthMeResponse>('/auth/me')
      .then((res) => setAuthUser(res.authenticated ? res.user : null))
      .catch(() => setAuthUser(null))
  }, [])

  async function handleLogin() {
    if (!loginId || !password) { setStatus('아이디/비밀번호를 입력하세요'); return }
    setAuthBusy(true)
    try {
      const user = await request<AuthUser>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ loginId, password }),
      })
      setAuthUser(user)
      setPassword('')
      setStatus(`로그인 완료: ${user.nickname}`)
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : String(e)
      setStatus(`로그인 실패: ${msg}`)
    } finally {
      setAuthBusy(false)
    }
  }

  async function handleLogout() {
    setAuthBusy(true)
    try {
      await request<unknown>('/auth/logout', { method: 'POST' })
      setAuthUser(null)
      setStatus('로그아웃 완료')
    } catch (e) {
      setStatus(`로그아웃 실패: ${e}`)
    } finally {
      setAuthBusy(false)
    }
  }

  // ── 모델 로드 ───────────────────────────────────────────────────────
  async function handleLoadModel() {
    setStatus('모델 로딩 중...')
    try {
      const restored = await loadModel('/models/mnist-model/model.json')
      setIsLoaded(true)
      setRestoredFromLocal(restored)

      // DB에서 복원된 샘플 수 반영
      const count = getSampleCount()
      setSampleCount(count)
      const perLabel = Array(10).fill(0)
      getSamplePreviews().forEach(s => perLabel[s.label]++)
      setSamplePerLabel(perLabel)

      setStatus(
        restored
          ? `모델 로드 완료 — 저장된 가중치 복원됨 (누적 샘플 ${count}개)`
          : `모델 로드 완료 — 숫자를 그려보세요 (누적 샘플 ${count}개)`
      )
    } catch (e) {
      setStatus(`로드 실패: ${e}`)
    }
  }

  async function handleClearLocalWeights() {
    await clearWeightsFromLocal()
    setRestoredFromLocal(false)
    setStatus('저장된 가중치를 삭제했습니다. 기본 모델로 돌아가려면 새로고침하세요.')
  }

  // ── 그림판 ──────────────────────────────────────────────────────────
  // 마우스·터치 공통: 캔버스 내 좌표 계산 (터치는 scale 보정까지)
  function getPos(e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    const point = 'touches' in e ? e.touches[0] : e
    return {
      x: (point.clientX - rect.left) * scaleX,
      y: (point.clientY - rect.top) * scaleY,
    }
  }

  function handleDrawStart(e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) {
    if (!isLoaded) return
    if ('touches' in e) e.preventDefault() // 터치 시 스크롤 방지
    setIsDrawing(true)
    const ctx = canvasRef.current!.getContext('2d')!
    const { x, y } = getPos(e)
    ctx.beginPath()
    ctx.moveTo(x, y)
  }

  function handleDrawMove(e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) {
    if (!isDrawing) return
    if ('touches' in e) e.preventDefault()
    const ctx = canvasRef.current!.getContext('2d')!
    ctx.lineWidth = 22
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = 'black'
    const { x, y } = getPos(e)
    ctx.lineTo(x, y)
    ctx.stroke()
  }

  function handleDrawEnd() { setIsDrawing(false) }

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
      setStatus(`예측 결과: ${result.digit} (${(result.confidence * 100).toFixed(1)}%)`)
    } catch (e) {
      setStatus(`예측 실패: ${e}`)
    }
  }

  // ── 샘플 수집 ───────────────────────────────────────────────────────
  async function handleCollect() {
    if (!isLoaded || !canvasRef.current) return
    await collectSample(canvasRef.current, selectedLabel)
    const count = getSampleCount()
    setSampleCount(count)
    setSamplePerLabel(prev => {
      const next = [...prev]
      next[selectedLabel] += 1
      return next
    })
    setStatus(`"${selectedLabel}" 샘플 저장 완료 (누적 ${count}개)`)
    handleClear()
  }

  async function handleClearSamples() {
    await clearSavedSamples()
    setSampleCount(0)
    setSamplePerLabel(Array(10).fill(0))
    setStatus('샘플 전체 초기화 완료')
  }

  // ── 샘플 수정 모달 ───────────────────────────────────────────────────
  function handleOpenModal() {
    const previews = getSamplePreviews()
    setModalPreviews(previews)
    setPendingRemovals(new Set())
    const firstLabel = previews[0]?.label ?? 0
    setActiveModalTab(firstLabel)
    setShowModal(true)
  }

  function handleToggleRemoval(index: number) {
    setPendingRemovals(prev => {
      const next = new Set(prev)
      next.has(index) ? next.delete(index) : next.add(index)
      return next
    })
  }

  async function handleModalConfirm() {
    if (pendingRemovals.size > 0) {
      await removeSamples(Array.from(pendingRemovals))
      const remaining = getSamplePreviews()
      const newPerLabel = Array(10).fill(0)
      remaining.forEach(s => newPerLabel[s.label]++)
      setSamplePerLabel(newPerLabel)
      setSampleCount(remaining.length)
      setStatus(`샘플 ${pendingRemovals.size}개 삭제 완료 (누적 ${remaining.length}개)`)
    }
    setShowModal(false)
  }

  function handleModalCancel() {
    setShowModal(false)
  }

  // ── 재학습 ──────────────────────────────────────────────────────────
  async function handleTrain() {
    if (sampleCount === 0) { setStatus('먼저 샘플을 수집하세요'); return }
    setIsTraining(true)
    setTrainLog([])
    setStatus('재학습 중... (base Dense 리셋 후 누적 샘플 전체 학습)')
    try {
      await trainDenseHead((epoch, loss, acc) => {
        setTrainLog(prev => [
          ...prev,
          `Epoch ${epoch}/15  |  loss: ${loss.toFixed(4)}  |  acc: ${(acc * 100).toFixed(1)}%`,
        ])
      })
      setStatus(`재학습 완료! (누적 샘플 ${sampleCount}개 사용) — 정확도 측정 버튼을 눌러보세요`)
    } catch (e) {
      setStatus(`재학습 실패: ${e}`)
    } finally {
      setIsTraining(false)
    }
  }

  // ── 정확도 측정 ─────────────────────────────────────────────────────
  async function handleEvaluate() {
    if (!isLoaded) return
    setIsEvaluating(true)
    setStatus('공통 테스트셋 평가 중...')
    try {
      const acc = await evaluateAccuracy()
      setAccuracy(acc)
      setStatus(`정확도 측정 완료: ${(acc * 100).toFixed(1)}%`)
    } catch (e) {
      setStatus(`평가 실패: ${e}`)
    } finally {
      setIsEvaluating(false)
    }
  }

  // ── 스타일 상수 ─────────────────────────────────────────────────────
  const card: React.CSSProperties = {
    background: '#f9f9f9',
    border: '1px solid #ddd',
    borderRadius: '12px',
    padding: '20px',
    marginBottom: '16px',
  }

  const btnBase: React.CSSProperties = {
    padding: '10px 20px',
    borderRadius: '8px',
    border: 'none',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 'bold',
  }

  const modalTabPreviews = modalPreviews.filter(s => s.label === activeModalTab)
  const labelsWithSamples = Array.from(new Set(modalPreviews.map(s => s.label))).sort((a, b) => a - b)

  // ── 렌더링 ──────────────────────────────────────────────────────────
  return (
    <div style={{ padding: '32px', fontFamily: 'sans-serif', maxWidth: '680px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '4px' }}>MNIST 테스트</h1>
      <p style={{ color: '#666', marginBottom: '20px', fontSize: '14px' }}>
        상태: <strong>{status}</strong>
      </p>

      {/* ── 0. 로그인 (서버 API 테스트용) ── */}
      <div style={card}>
        <h3 style={{ margin: '0 0 12px' }}>0. 로그인</h3>
        {authUser ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '14px' }}>
              ✅ <strong>{authUser.nickname}</strong> ({authUser.loginId})
            </span>
            <button
              onClick={handleLogout}
              disabled={authBusy}
              style={{ ...btnBase, padding: '6px 14px', fontSize: '12px', background: '#fff', color: '#c00', border: '1px solid #c00' }}
            >
              로그아웃
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="아이디"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              disabled={authBusy}
              style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '14px' }}
            />
            <input
              type="password"
              placeholder="비밀번호"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              disabled={authBusy}
              style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '14px' }}
            />
            <button
              onClick={handleLogin}
              disabled={authBusy}
              style={{ ...btnBase, background: '#4CAF50', color: 'white' }}
            >
              {authBusy ? '...' : '로그인'}
            </button>
          </div>
        )}
      </div>

      {/* ── 1. 모델 로드 ── */}
      <div style={card}>
        <h3 style={{ margin: '0 0 12px' }}>1. 모델 로드</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={handleLoadModel}
            disabled={isLoaded}
            style={{
              ...btnBase,
              background: isLoaded ? '#d4edda' : '#4CAF50',
              color: isLoaded ? '#155724' : 'white',
            }}
          >
            {isLoaded ? '✅ 모델 로드 완료' : '모델 로드'}
          </button>
          {isLoaded && (
            <span style={{ fontSize: '13px', color: '#666' }}>
              기본 모델: 클래스당 50장 × 10 = <strong>총 500장</strong> 학습
            </span>
          )}
        </div>
        {restoredFromLocal && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '12px' }}>
            <span style={{ fontSize: '13px', color: '#4CAF50' }}>
              💾 저장된 가중치 복원됨
            </span>
            <button
              onClick={handleClearLocalWeights}
              style={{ ...btnBase, padding: '6px 14px', fontSize: '12px', background: '#fff', color: '#c00', border: '1px solid #c00' }}
            >
              가중치 초기화
            </button>
          </div>
        )}
      </div>

      {/* ── 2. 그림판 + 예측 + 샘플 수집 ── */}
      <div style={card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <h3 style={{ margin: 0 }}>2. 숫자 그리기 & 샘플 수집</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {sampleCount > 0 && (
              <button
                onClick={handleOpenModal}
                style={{ ...btnBase, padding: '4px 12px', fontSize: '13px', background: '#fff', color: '#555', border: '1px solid #bbb' }}
              >
                샘플 수정
              </button>
            )}
            <span style={{
              background: '#FF9800', color: 'white',
              borderRadius: '20px', padding: '4px 12px',
              fontSize: '14px', fontWeight: 'bold',
            }}>
              누적 {sampleCount}개
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
          {/* 캔버스 */}
          <canvas
            ref={canvasRef}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            style={{
              border: '2px solid #333', borderRadius: '8px',
              cursor: isLoaded ? 'default' : 'not-allowed',
              background: 'white', flexShrink: 0,
              touchAction: 'none', // 터치 시 브라우저 기본 제스처(스크롤/줌) 차단
            }}
            onMouseDown={handleDrawStart}
            onMouseMove={handleDrawMove}
            onMouseUp={handleDrawEnd}
            onMouseLeave={handleDrawEnd}
            onTouchStart={handleDrawStart}
            onTouchMove={handleDrawMove}
            onTouchEnd={handleDrawEnd}
            onTouchCancel={handleDrawEnd}
          />

          {/* 오른쪽 패널 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
            {/* 예측 결과 */}
            <div style={{
              border: '2px solid #333', borderRadius: '12px',
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              background: prediction !== null ? '#e8f4fd' : '#f5f5f5',
              padding: '12px 0',
            }}>
              <span style={{ fontSize: '12px', color: '#888', marginBottom: '4px' }}>예측 결과</span>
              <span style={{ fontSize: '48px', fontWeight: 'bold', color: '#2196F3' }}>
                {prediction !== null ? prediction.digit : '?'}
              </span>
              {prediction !== null && (
                <span style={{ fontSize: '13px', color: '#888', marginTop: '4px' }}>
                  {(prediction.confidence * 100).toFixed(1)}%
                </span>
              )}
            </div>

            <button onClick={handlePredict} disabled={!isLoaded}
              style={{ ...btnBase, background: '#2196F3', color: 'white' }}>
              예측하기
            </button>
            <button onClick={handleClear} disabled={!isLoaded}
              style={{ ...btnBase, background: '#fff', color: '#333', border: '1px solid #ccc' }}>
              지우기
            </button>

            <hr style={{ margin: '4px 0', borderColor: '#ddd' }} />

            {/* 라벨 선택 */}
            <p style={{ margin: 0, fontSize: '13px', color: '#555' }}>정답 숫자 선택:</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '6px' }}>
              {Array.from({ length: 10 }, (_, i) => (
                <button key={i} onClick={() => setSelectedLabel(i)} style={{
                  padding: '8px 0', borderRadius: '8px',
                  border: selectedLabel === i ? '2px solid #2196F3' : '2px solid #ddd',
                  background: selectedLabel === i ? '#e3f2fd' : 'white',
                  color: selectedLabel === i ? '#1565C0' : '#333',
                  fontWeight: 'bold', fontSize: '15px', cursor: 'pointer', position: 'relative',
                }}>
                  {i}
                  {samplePerLabel[i] > 0 && (
                    <span style={{
                      position: 'absolute', top: '-6px', right: '-6px',
                      background: '#FF5722', color: 'white', borderRadius: '50%',
                      width: '18px', height: '18px', fontSize: '10px',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold',
                    }}>
                      {samplePerLabel[i]}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <button onClick={handleCollect} disabled={!isLoaded}
              style={{ ...btnBase, background: '#FF9800', color: 'white', padding: '16px 20px', fontSize: '17px' }}>
              "{selectedLabel}" 으로 저장
            </button>
            <button onClick={handleClearSamples} disabled={sampleCount === 0}
              style={{ ...btnBase, background: '#fff', color: '#c00', border: '1px solid #c00' }}>
              샘플 전체 초기화
            </button>
          </div>
        </div>
      </div>

      {/* ── 3. 재학습 + 정확도 측정 ── */}
      <div style={card}>
        <h3 style={{ margin: '0 0 12px' }}>3. Dense Head 재학습</h3>
        <button
          onClick={handleTrain}
          disabled={!isLoaded || isTraining || isEvaluating || sampleCount === 0}
          style={{
            ...btnBase,
            background: sampleCount === 0 ? '#ccc' : '#9C27B0',
            color: 'white',
            width: '100%',
            padding: '14px',
            fontSize: '16px',
          }}
        >
          {isTraining ? '학습 중...' : `재학습 시작 (누적 샘플 ${sampleCount}개)`}
        </button>

        <button
          onClick={handleEvaluate}
          disabled={!isLoaded || isEvaluating || isTraining}
          style={{
            ...btnBase,
            background: !isLoaded ? '#ccc' : '#607D8B',
            color: 'white',
            width: '100%',
            padding: '14px',
            fontSize: '16px',
            marginTop: '10px',
          }}
        >
          {isEvaluating ? '평가 중...' : '정확도 측정 (공통 테스트셋 1,000장)'}
        </button>

        {trainLog.length > 0 && (
          <pre style={{
            background: '#1e1e1e',
            color: '#d4d4d4',
            padding: '12px',
            borderRadius: '8px',
            marginTop: '12px',
            fontSize: '12px',
            maxHeight: '180px',
            overflowY: 'auto',
            lineHeight: '1.6',
          }}>
            {trainLog.join('\n')}
          </pre>
        )}

        {accuracy !== null && !isTraining && (
          <div style={{
            marginTop: '12px', padding: '16px',
            background: '#f3e5f5', borderRadius: '12px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <span style={{ fontSize: '14px', color: '#6a1b9a' }}>공통 테스트셋 정확도 (1,000장)</span>
            <span style={{ fontSize: '28px', fontWeight: 'bold', color: '#9C27B0' }}>
              {(accuracy * 100).toFixed(1)}%
            </span>
          </div>
        )}
      </div>

      {/* ── 샘플 수정 모달 ── */}
      {showModal && (
        <div style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000,
        }}>
          <div style={{
            background: 'white', borderRadius: '16px',
            padding: '24px', width: '520px', maxHeight: '80vh',
            display: 'flex', flexDirection: 'column', gap: '16px',
          }}>
            <h3 style={{ margin: 0 }}>샘플 수정</h3>

            {/* 라벨 탭 */}
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {labelsWithSamples.map(label => {
                const count = modalPreviews.filter(s => s.label === label).length
                const removedCount = modalPreviews.filter(s => s.label === label && pendingRemovals.has(s.index)).length
                return (
                  <button
                    key={label}
                    onClick={() => setActiveModalTab(label)}
                    style={{
                      padding: '6px 14px', borderRadius: '20px', cursor: 'pointer',
                      border: activeModalTab === label ? '2px solid #2196F3' : '2px solid #ddd',
                      background: activeModalTab === label ? '#e3f2fd' : 'white',
                      color: activeModalTab === label ? '#1565C0' : '#333',
                      fontWeight: 'bold', fontSize: '13px',
                    }}
                  >
                    {label} ({count - removedCount}/{count})
                  </button>
                )
              })}
            </div>

            {/* 썸네일 그리드 */}
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)',
              gap: '10px', overflowY: 'auto', maxHeight: '340px', padding: '4px',
            }}>
              {modalTabPreviews.map(({ index, imageUrl }) => {
                const isMarked = pendingRemovals.has(index)
                return (
                  <div
                    key={index}
                    style={{ position: 'relative', cursor: 'pointer' }}
                    onClick={() => handleToggleRemoval(index)}
                  >
                    <img
                      src={imageUrl}
                      style={{
                        width: '80px', height: '80px',
                        border: isMarked ? '2px solid #f44336' : '2px solid #ddd',
                        borderRadius: '8px',
                        opacity: isMarked ? 0.4 : 1,
                        display: 'block',
                      }}
                    />
                    {isMarked && (
                      <div style={{
                        position: 'absolute', top: '2px', right: '2px',
                        background: '#f44336', color: 'white',
                        borderRadius: '50%', width: '20px', height: '20px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '12px', fontWeight: 'bold',
                      }}>
                        ✕
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {pendingRemovals.size > 0 && (
              <p style={{ margin: 0, fontSize: '13px', color: '#f44336' }}>
                {pendingRemovals.size}개 삭제 예정 (확인 버튼을 눌러야 적용됩니다)
              </p>
            )}

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                onClick={handleModalCancel}
                style={{ ...btnBase, background: '#fff', color: '#333', border: '1px solid #ccc' }}
              >
                취소
              </button>
              <button
                onClick={handleModalConfirm}
                style={{ ...btnBase, background: '#2196F3', color: 'white' }}
              >
                확인
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
