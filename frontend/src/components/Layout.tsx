import { Outlet } from 'react-router-dom'
import NavBar from '@/components/NavBar'
import BgmControl from '@/features/audio/BgmControl'

export default function Layout() {
  return (
    <>
      <NavBar />
      <main className="app-main">
        <BgmControl />
        <Outlet />
      </main>
    </>
  )
}
