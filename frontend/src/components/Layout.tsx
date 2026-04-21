import { Outlet } from 'react-router-dom'
import NavBar from '@/components/NavBar'

export default function Layout() {
  return (
    <div className="tablet-frame">
      <NavBar />
      <main className="tablet-content">
        <Outlet />
      </main>
    </div>
  )
}
