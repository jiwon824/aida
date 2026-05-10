import { BrowserRouter, Routes, Route, Outlet, Navigate } from "react-router-dom";
import Layout from "@/components/Layout";
import ProtectedRoute from "@/components/ProtectedRoute";
import PublicOnlyRoute from "@/components/PublicOnlyRoute";
import LoginPage from "@/features/auth/pages/LoginPage";
import SignupPage from "@/features/auth/pages/SignupPage";
import LandingPage from "@/features/landing/pages/LandingPage";
import HomePage from "@/features/home/pages/HomePage";
import MnistPage from "@/features/mnist/pages/MnistPage";
import PetPage from "@/features/pet/pages/PetPage";
import ProfilePage from "@/features/profile/pages/ProfilePage";
import RagPage from "@/features/rag/pages/RagPage";
import PetIntroPage from "@/features/story/pet/pages/intro/PetIntroPage";
import PetTrain1PlaceholderPage from "@/features/story/pet/pages/train1-temp/PetTrain1PlaceholderPage";
import PetTrain2PlaceholderPage from "@/features/story/pet/pages/train2-temp/PetTrain2PlaceholderPage";
import PetCompletePage from "@/features/story/pet/pages/complete/PetCompletePage";
import PetDiscoveryPage from "@/features/story/pet/pages/discovery/PetDiscoveryPage";
import PetStoryNextPage from "@/features/story/pet/pages/next/PetStoryNextPage";
import { PetStorySessionProvider } from "@/features/story/pet/state/petStorySessionStore";
import EndingStoryPage from "@/features/story/ending/pages/EndingStoryPage";
import StoryPrototypePage from "@/features/story/pages/StoryPrototypePage";
import { AuthProvider } from "@/hooks/AuthProvider";

function PetStorySessionLayout() {
  return (
    <PetStorySessionProvider>
      <Outlet />
    </PetStorySessionProvider>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            {/* 인증 불필요 */}
            <Route path="/" element={<LandingPage />} />
            <Route
              path="/story/onboarding"
              element={<StoryPrototypePage entryMode="onboarding" />}
            />
            <Route element={<PetStorySessionLayout />}>
              <Route path="/story/pet/intro" element={<PetIntroPage />} />
              <Route
                path="/story/pet/intro/train-ready"
                element={<Navigate to="/story/pet/intro" replace />}
              />
              <Route path="/story/pet/train1" element={<PetTrain1PlaceholderPage />} />
              <Route
                path="/story/pet/train1/temp"
                element={<Navigate to="/story/pet/train1" replace />}
              />
              <Route path="/story/pet/discovery" element={<PetDiscoveryPage />} />
              <Route path="/story/pet/train2" element={<PetTrain2PlaceholderPage />} />
              <Route
                path="/story/pet/train2/temp"
                element={<Navigate to="/story/pet/train2" replace />}
              />
              <Route path="/story/pet/complete" element={<PetCompletePage />} />
              <Route path="/story/pet/next" element={<PetStoryNextPage />} />
            </Route>
            {/* 위 라우터 인증 필요쪽으로 옮기기 */}
            <Route element={<PublicOnlyRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route path="/home" element={<HomePage />} />
              <Route path="/story" element={<StoryPrototypePage />} />
              <Route path="/story/ending" element={<EndingStoryPage />} />
              <Route
                path="/story/:scenarioCode"
                element={<StoryPrototypePage />}
              />
              <Route
                path="/story/:scenarioCode/:phase"
                element={<StoryPrototypePage />}
              />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/mnist" element={<MnistPage />} />
              <Route path="/pet" element={<PetPage />} />
              <Route path="/rag" element={<RagPage />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;



