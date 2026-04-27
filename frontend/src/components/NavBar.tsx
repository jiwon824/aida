import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

export default function NavBar() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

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
        에이~아이다
      </Link>
      {user && (
        <div className="app-navbar-actions">
          <Link to="/profile" className="app-navbar-user app-navbar-profile-link">
            {user.nickname}
          </Link>
          <button type="button" className="app-navbar-logout" onClick={handleLogout}>
            로그아웃
          </button>
        </div>
      )}
    </header>
  )
}
