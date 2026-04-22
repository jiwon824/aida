import { Link } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

export default function NavBar() {
  const { user } = useAuth()

  return (
    <header className="app-navbar">
      <Link to={user ? '/home' : '/'} className="app-navbar-brand">
        에이~아이다
      </Link>
      {user && <span className="app-navbar-user">{user.nickname}</span>}
    </header>
  )
}
