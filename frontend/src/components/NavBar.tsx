import { Link, useNavigate } from 'react-router-dom'
import { isDevAuthUser } from '@/features/auth/utils/devAuth'
import { useAuth } from '@/hooks/useAuth'

export default function NavBar() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const residentLabel = user ? (isDevAuthUser(user) ? '임시 주민' : `${user.nickname} 주민`) : ''

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/', { replace: true })
    } catch {
      // 로그아웃 실패 시 현재 화면에 남아 세션 상태를 오해하지 않도록 한다.
    }
  }

  return (
    <header className="app-navbar">
      <Link to={user ? '/home' : '/'} className="app-navbar-brand">
        아이다
      </Link>
      {user && (
        <div className="app-navbar-actions">
          <span className="app-navbar-user">{residentLabel}</span>
          <button
            type="button"
            className="app-navbar-logout"
            onClick={handleLogout}
          >
            로그아웃
          </button>
        </div>
      )}
    </header>
  )
}
