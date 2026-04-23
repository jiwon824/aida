import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from '@/components/Layout'
import LoginPage from '@/features/auth/pages/LoginPage'
import SignupPage from '@/features/auth/pages/SignupPage'
import LandingPage from '@/features/landing/pages/LandingPage'
import HomePage from '@/features/home/pages/HomePage'
import MnistPage from '@/features/mnist/pages/MnistPage'
import PetPage from '@/features/pet/pages/PetPage'
import RagPage from '@/features/rag/pages/RagPage'
import { AuthProvider } from '@/hooks/AuthProvider'
import ProtectedRoute from '@/components/ProtectedRoute'
import PublicOnlyRoute from '@/components/PublicOnlyRoute'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            {/* 인증 불필요 */}
            <Route path="/" element={<LandingPage />} />
            <Route element={<PublicOnlyRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route path="/home" element={<HomePage />} />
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
