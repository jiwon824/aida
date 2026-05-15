import { Outlet } from 'react-router-dom'
import NavBar from '@/components/NavBar'
import BgmControl from '@/features/audio/BgmControl'
import SfxControl from '@/features/audio/SfxControl'

export default function Layout() {
  return (
    <>
      <NavBar />
      <main className="app-main">
        <BgmControl />
        <SfxControl />
        <Outlet />
      </main>
    </>
  )
}
