import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { isDevAuthUser } from '@/features/auth/utils/devAuth'
import { useAuth } from '@/hooks/useAuth'

export default function NavBar() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const userMenuRef = useRef<HTMLDivElement>(null)
  const residentLabel = user ? (isDevAuthUser(user) ? '임시 주민' : `${user.nickname} 주민`) : ''

  useEffect(() => {
    if (!isUserMenuOpen) return

    const handlePointerDown = (event: PointerEvent) => {
      if (userMenuRef.current?.contains(event.target as Node)) return
      setIsUserMenuOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [isUserMenuOpen])

  const handleLogout = async () => {
    try {
      await logout()
      setIsUserMenuOpen(false)
      navigate('/', { replace: true })
    } catch {
      // 로그아웃 실패 시 현재 화면에 남아 세션 상태를 오해하지 않도록 한다.
    }
  }

  return (
    <header className="app-navbar">
      <Link to={user ? '/home' : '/'} className="app-navbar-brand">
        에이~아이다
      </Link>
      {user && (
        <div className="app-navbar-actions" ref={userMenuRef}>
          <button
            type="button"
            className="app-navbar-user"
            aria-haspopup="menu"
            aria-expanded={isUserMenuOpen}
            aria-label="사용자 메뉴 열기"
            onClick={() => setIsUserMenuOpen((open) => !open)}
          >
            {residentLabel}
          </button>
          {isUserMenuOpen && (
            <div className="app-navbar-menu" role="menu">
              <button type="button" className="app-navbar-logout" role="menuitem" onClick={handleLogout}>
                마을 나가기
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  )
}
