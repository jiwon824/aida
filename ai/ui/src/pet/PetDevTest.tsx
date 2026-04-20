import { useState } from 'react'
import { loadMobileNet } from './petEngine'

export default function PetDevTest() {
  const [status, setStatus] = useState<string>('대기 중')

  async function handleLoadModel() {
    setStatus('MobileNet 로딩 중...')
    await loadMobileNet()
    setStatus('MobileNet 로드 완료')
  }

  return (
    <div style={{ padding: '24px' }}>
      <h1>PET 테스트</h1>
      <p>상태: {status}</p>
      <button onClick={handleLoadModel}>MobileNet 로드</button>
    </div>
  )
}
