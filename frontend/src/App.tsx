import { BrowserRouter, Routes, Route, Outlet, Navigate, useParams } from "react-router-dom";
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
import { BgmProvider, useBgm } from "@/features/audio/BgmProvider";
import PetIntroPage from "@/features/story/pet/pages/intro/PetIntroPage";
import PetTrain1Entry from "@/features/story/pet/pages/train/PetTrain1Entry";
import PetTrain2Entry from "@/features/story/pet/pages/train/PetTrain2Entry";
import PetCompletePage from "@/features/story/pet/pages/complete/PetCompletePage";
import PetDiscoveryPage from "@/features/story/pet/pages/discovery/PetDiscoveryPage";
import { PetStorySessionProvider } from "@/features/story/pet/state/petStorySessionStore";
import EndingStoryPage from "@/features/story/ending/pages/EndingStoryPage";
import StoryPrototypePage from "@/features/story/pages/StoryPrototypePage";
import { AuthProvider } from "@/hooks/AuthProvider";

function PetStoryBgm() {
  useBgm("pet");
  return null;
}

function MnistBgm() {
  useBgm("mnist");
  return null;
}

function RagBgm() {
  useBgm("rag");
  return null;
}

function StoryPrototypePageWithBgm() {
  const { scenarioCode } = useParams();
  const normalizedScenarioCode = scenarioCode?.toUpperCase();

  return (
    <>
      {normalizedScenarioCode === "MNIST" ? <MnistBgm /> : null}
      {normalizedScenarioCode === "RAG" ? <RagBgm /> : null}
      <StoryPrototypePage />
    </>
  );
}

function MnistPageWithBgm() {
  return (
    <>
      <MnistBgm />
      <MnistPage />
    </>
  );
}

function RagPageWithBgm() {
  return (
    <>
      <RagBgm />
      <RagPage />
    </>
  );
}

function PetStorySessionLayout() {
  return (
    <PetStorySessionProvider>
      <PetStoryBgm />
      <Outlet />
    </PetStorySessionProvider>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <BgmProvider>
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
              <Route path="/story/pet/train1" element={<PetTrain1Entry />} />
              <Route
                path="/story/pet/train1/temp"
                element={<Navigate to="/story/pet/train1" replace />}
              />
              <Route path="/story/pet/discovery" element={<PetDiscoveryPage />} />
              <Route path="/story/pet/train2" element={<PetTrain2Entry />} />
              <Route
                path="/story/pet/train2/temp"
                element={<Navigate to="/story/pet/train2" replace />}
              />
              <Route path="/story/pet/complete" element={<PetCompletePage />} />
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
                element={<StoryPrototypePageWithBgm />}
              />
              <Route
                path="/story/:scenarioCode/:phase"
                element={<StoryPrototypePageWithBgm />}
              />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/mnist" element={<MnistPageWithBgm />} />
              <Route path="/pet" element={<PetPage />} />
              <Route path="/rag" element={<RagPageWithBgm />} />
            </Route>
            </Route>
          </Routes>
        </BgmProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;



