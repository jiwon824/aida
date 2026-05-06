import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { usePetStorySession } from '../state/petStorySessionStore'

interface PetStoryRouteGuardProps {
  children: ReactNode
  requireDatasets?: boolean
  requireRoundOneOutcome?: boolean
  requireRoundTwoOutcome?: boolean
}

export default function PetStoryRouteGuard({
  children,
  requireDatasets = false,
  requireRoundOneOutcome = false,
  requireRoundTwoOutcome = false,
}: PetStoryRouteGuardProps) {
  const storySession = usePetStorySession()

  if (storySession.isInitializing) {
    return <section className="app-main">pet 스토리 실험 준비 중이에요...</section>
  }

  if (requireDatasets) {
    const hasDatasets = storySession.biasedData.length > 0
      && storySession.diverseData.length > 0
      && storySession.testData.length > 0

    if (!hasDatasets) {
      return <Navigate to="/story/pet/intro" replace />
    }
  }

  if (requireRoundOneOutcome && storySession.round1Results.length === 0) {
    return <Navigate to="/story/pet/intro" replace />
  }

  if (requireRoundTwoOutcome && storySession.round2Results.length === 0) {
    return <Navigate to="/story/pet/intro" replace />
  }

  return <>{children}</>
}