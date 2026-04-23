import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

export default function NavBar() {
  const navigate = useNavigate()
  const { user, loading, logout } = useAuth()
  const [logoutError, setLogoutError] = useState<string | null>(null)

  const handleLogout = async () => {
    setLogoutError(null)
    try {
      await logout()
      navigate('/')
    } catch {
      setLogoutError('로그아웃에 실패했어요. 잠시 후 다시 시도해주세요.')
    }
  }

  return (
    <header className="app-navbar">
      <Link to={user ? '/home' : '/'} className="nav-brand">에이~아이다</Link>

      <div className="nav-actions">
        {loading ? null : user ? (
          <>
            <span className="nav-user">{user.nickname}님</span>
            <button type="button" className="nav-link-button" onClick={handleLogout}>
              로그아웃
            </button>
            {logoutError ? <span className="nav-error">{logoutError}</span> : null}
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link">로그인</Link>
            <Link to="/signup" className="nav-link">회원가입</Link>
          </>
        )}
      </div>
    </header>
  )
}
