import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

export default function NavBar() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const handleLogout = async () => {
    await logout()
    navigate('/', { replace: true })
  }

  return (
    <header className="app-navbar">
      <Link to={user ? '/home' : '/'} className="app-navbar-brand">
        에이~아이다
      </Link>
      {user && (
        <div className="app-navbar-actions">
          <span className="app-navbar-user">{user.nickname}</span>
          <button type="button" className="app-navbar-logout" onClick={handleLogout}>
            로그아웃
          </button>
        </div>
      )}
    </header>
  )
}
