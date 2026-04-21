import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from '@/components/Layout'
import LoginPage from '@/features/auth/pages/LoginPage'
import SignupPage from '@/features/auth/pages/SignupPage'
import LandingPage from '@/features/landing/pages/LandingPage'
import HomePage from '@/features/home/pages/HomePage'
import MnistPage from '@/features/mnist/pages/MnistPage'
import PetPage from '@/features/pet/pages/PetPage'
import RagPage from '@/features/rag/pages/RagPage'
import { AuthProvider } from '@/hooks/useAuth'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            {/* 인증 불필요 */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            {/* 인증 필요 (가드는 태스크 3에서 추가) */}
            <Route path="/home" element={<HomePage />} />
            <Route path="/mnist" element={<MnistPage />} />
            <Route path="/pet" element={<PetPage />} />
            <Route path="/rag" element={<RagPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
