import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from '@/components/Layout'
import ProtectedRoute from '@/components/ProtectedRoute'
import PublicOnlyRoute from '@/components/PublicOnlyRoute'
import LoginPage from '@/features/auth/pages/LoginPage'
import LandingPage from '@/features/landing/pages/LandingPage'
import HomePage from '@/features/home/pages/HomePage'
import MnistPage from '@/features/mnist/pages/MnistPage'
import PetPage from '@/features/pet/pages/PetPage'
import RagPage from '@/features/rag/pages/RagPage'
import StoryPrototypePage from '@/features/story/pages/StoryPrototypePage'
import { AuthProvider } from '@/hooks/AuthProvider'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            {/* 인증 불필요 */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/story/onboarding" element={<StoryPrototypePage entryMode="onboarding" />} />
            <Route element={<PublicOnlyRoute />}>
              <Route path="/login" element={<LoginPage />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route path="/home" element={<HomePage />} />
              <Route path="/story" element={<StoryPrototypePage />} />
              <Route path="/mnist" element={<MnistPage />} />
              <Route path="/pet" element={<PetPage />} />
              <Route path="/rag" element={<RagPage />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
