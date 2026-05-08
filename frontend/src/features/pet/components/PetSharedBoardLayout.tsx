import { useEffect, useRef, useState } from 'react'

const BOARD_W = 1200
const BOARD_H = 800

interface PetSharedBoardLayoutProps {
  children: React.ReactNode
  showHeader?: boolean
  hideBoardBackground?: boolean
}

export default function PetSharedBoardLayout({ children, showHeader = true, hideBoardBackground = false }: PetSharedBoardLayoutProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  /* ── ResizeObserver: 부모 크기 기반 scale 계산 ── */
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const updateScale = () => {
      const parent = container.parentElement
      if (!parent) return
      const pw = parent.clientWidth
      const ph = parent.clientHeight
      const s = Math.min(pw / BOARD_W, ph / BOARD_H)
      setScale(s)
    }

    updateScale()
    const ro = new ResizeObserver(updateScale)
    ro.observe(container.parentElement!)
    return () => ro.disconnect()
  }, [])

  return (
    <div className="pet-intro-scaler-root" ref={containerRef}>
      <div
        className={`pet-intro-board ${hideBoardBackground ? 'no-bg' : ''}`}
        style={{
          width: BOARD_W,
          height: BOARD_H,
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
        }}
      >
        {/* ── 타이틀 간판 ── */}
        {showHeader && <div className="pet-intro-title-sign">동물유치원</div>}

        {children}
      </div>
    </div>
  )
}
