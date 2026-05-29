import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

import { isMnistViewportBlocked } from '@/features/mnist/utils/mnistViewportGuard'

const GUARDED_PATH_PREFIXES = ['/story', '/mnist', '/pet', '/rag']

function shouldGuardPath(pathname: string) {
  return GUARDED_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  )
}

export default function ViewportAspectGate() {
  const location = useLocation()
  const [isBlocked, setIsBlocked] = useState(false)

  useEffect(() => {
    const updateViewportBlock = () => {
      setIsBlocked(
        isMnistViewportBlocked({
          width: window.innerWidth,
          height: window.innerHeight,
        }),
      )
    }

    updateViewportBlock()
    window.addEventListener('resize', updateViewportBlock)
    return () => window.removeEventListener('resize', updateViewportBlock)
  }, [])

  if (!isBlocked || !shouldGuardPath(location.pathname)) {
    return null
  }

  return (
    <div className="viewport-aspect-gate" role="alert" aria-live="assertive">
      <div className="viewport-aspect-gate-panel">
        <h2>이 화면에서는 진행할 수 없어요</h2>
        <p className="viewport-aspect-gate-message">
          <span>스토리와 학습 화면은 1280 x 800 비율 이상의</span>
          <span>넓은 화면에서 안정적으로 이용할 수 있어요.</span>
        </p>
        <p className="viewport-aspect-gate-subcopy">
          브라우저 창을 더 넓게 만들거나 전체 화면으로 전환해주세요.
        </p>
      </div>
    </div>
  )
}
