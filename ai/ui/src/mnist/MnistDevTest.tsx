import { useState } from 'react'
import { loadModel, predict } from './mnistEngine'

export default function MnistDevTest() {
  const [status, setStatus] = useState<string>('대기 중')
  const [result, setResult] = useState<number | null>(null)

  async function handleLoadModel() {
    setStatus('모델 로딩 중...')
    await loadModel('/models/mnist-model/model.json')
    setStatus('모델 로드 완료')
  }

  return (
    <div style={{ padding: '24px' }}>
      <h1>MNIST 테스트</h1>
      <p>상태: {status}</p>
      <button onClick={handleLoadModel}>모델 로드</button>
      {result !== null && <p>예측 결과: {result}</p>}
    </div>
  )
}
