/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react'
import type { PetReflectionResult } from '@/features/pet/components/PetReflectionScreen'
import type { DatasetItem } from '@/features/pet/utils/datasetLoader'
import type { PetFlowStage } from '@/features/pet/utils/petFlow'

export const PET_STORY_SESSION_STORAGE_KEY = 'pet-story-session-v2'

interface PetStoryPersistedState {
  currentStep: PetFlowStage
  sessionId?: string
  fixedTestSetId?: string
  displayOrder?: Record<string, number[]>
  issuedAt?: string
  expiresAt?: string
  biasedData: DatasetItem[]
  diverseData: DatasetItem[]
  testData: DatasetItem[]
  round1Labels: Array<number | null>
  round2Labels: Array<number | null>
  round1Results: PetReflectionResult[]
  round2Results: PetReflectionResult[]
  round1Acc: number
  round2Acc: number
}

export interface PetStorySessionState extends PetStoryPersistedState {
  hydrated: boolean
  isInitializing: boolean
  lastError: string | null
}

type PetStorySessionAction =
  | { type: 'set-initializing'; value: boolean }
  | { type: 'set-error'; message: string | null }
  | { type: 'bootstrap'; payload: Partial<PetStoryPersistedState> }
  | { type: 'set-step'; step: PetFlowStage }
  | { type: 'set-round1-labels'; labels: Array<number | null> }
  | { type: 'set-round2-labels'; labels: Array<number | null> }
  | { type: 'set-round1-outcome'; results: PetReflectionResult[]; accuracy: number }
  | { type: 'set-round2-outcome'; results: PetReflectionResult[]; accuracy: number }
  | { type: 'reset-round2' }
  | { type: 'clear' }

const PetStorySessionStateContext = createContext<PetStorySessionState | undefined>(undefined)
const PetStorySessionDispatchContext = createContext<Dispatch<PetStorySessionAction> | undefined>(undefined)

function createEmptyPersistedState(): PetStoryPersistedState {
  return {
    currentStep: 'intro',
    sessionId: undefined,
    fixedTestSetId: undefined,
    displayOrder: undefined,
    issuedAt: undefined,
    expiresAt: undefined,
    biasedData: [],
    diverseData: [],
    testData: [],
    round1Labels: [],
    round2Labels: [],
    round1Results: [],
    round2Results: [],
    round1Acc: 0,
    round2Acc: 0,
  }
}

function isDatasetArray(value: unknown): value is DatasetItem[] {
  return Array.isArray(value)
}

function isLabelArray(value: unknown): value is Array<number | null> {
  return Array.isArray(value)
    && value.every((item) => item === null || item === 0 || item === 1)
}

function isReflectionArray(value: unknown): value is PetReflectionResult[] {
  return Array.isArray(value)
}

export function loadPersistedPetStorySession(): PetStoryPersistedState | null {
  if (typeof window === 'undefined') return null

  try {
    const raw = window.sessionStorage.getItem(PET_STORY_SESSION_STORAGE_KEY)
    if (!raw) return null

    const parsed = JSON.parse(raw) as Partial<PetStoryPersistedState> & { version?: number }
    if (parsed.version !== 2) return null
    if (!parsed.currentStep) return null
    if (!isDatasetArray(parsed.biasedData) || !isDatasetArray(parsed.diverseData) || !isDatasetArray(parsed.testData)) {
      return null
    }
    if (!isLabelArray(parsed.round1Labels) || !isLabelArray(parsed.round2Labels)) {
      return null
    }
    if (!isReflectionArray(parsed.round1Results) || !isReflectionArray(parsed.round2Results)) {
      return null
    }

    return {
      currentStep: parsed.currentStep,
      sessionId: parsed.sessionId,
      fixedTestSetId: parsed.fixedTestSetId,
      displayOrder: parsed.displayOrder,
      issuedAt: parsed.issuedAt,
      expiresAt: parsed.expiresAt,
      biasedData: parsed.biasedData,
      diverseData: parsed.diverseData,
      testData: parsed.testData,
      round1Labels: parsed.round1Labels,
      round2Labels: parsed.round2Labels,
      round1Results: parsed.round1Results,
      round2Results: parsed.round2Results,
      round1Acc: typeof parsed.round1Acc === 'number' ? parsed.round1Acc : 0,
      round2Acc: typeof parsed.round2Acc === 'number' ? parsed.round2Acc : 0,
    }
  } catch {
    return null
  }
}

export function savePersistedPetStorySession(state: PetStoryPersistedState): void {
  if (typeof window === 'undefined') return

  window.sessionStorage.setItem(
    PET_STORY_SESSION_STORAGE_KEY,
    JSON.stringify({ version: 2, ...state }),
  )
}

export function clearPersistedPetStorySession(): void {
  if (typeof window === 'undefined') return
  window.sessionStorage.removeItem(PET_STORY_SESSION_STORAGE_KEY)
}

function createInitialState(): PetStorySessionState {
  const persisted = loadPersistedPetStorySession() ?? createEmptyPersistedState()
  return {
    ...persisted,
    hydrated: true,
    isInitializing: false,
    lastError: null,
  }
}

function shouldPersist(state: PetStorySessionState): boolean {
  return Boolean(
    state.sessionId
    || state.fixedTestSetId
    || state.biasedData.length
    || state.diverseData.length
    || state.testData.length
    || state.round1Results.length
    || state.round2Results.length,
  )
}

function reducer(state: PetStorySessionState, action: PetStorySessionAction): PetStorySessionState {
  switch (action.type) {
    case 'set-initializing':
      return {
        ...state,
        isInitializing: action.value,
      }
    case 'set-error':
      return {
        ...state,
        lastError: action.message,
        isInitializing: false,
      }
    case 'bootstrap': {
      const biasedData = action.payload.biasedData ?? state.biasedData
      const diverseData = action.payload.diverseData ?? state.diverseData
      return {
        ...state,
        ...action.payload,
        round1Labels: action.payload.round1Labels ?? (state.round1Labels.length ? state.round1Labels : new Array(biasedData.length).fill(null)),
        round2Labels: action.payload.round2Labels ?? (state.round2Labels.length ? state.round2Labels : new Array(diverseData.length).fill(null)),
        hydrated: true,
        isInitializing: false,
        lastError: null,
      }
    }
    case 'set-step':
      return {
        ...state,
        currentStep: action.step,
      }
    case 'set-round1-labels':
      return {
        ...state,
        round1Labels: action.labels,
      }
    case 'set-round2-labels':
      return {
        ...state,
        round2Labels: action.labels,
      }
    case 'set-round1-outcome':
      return {
        ...state,
        currentStep: 'reflect-1',
        round1Results: action.results,
        round1Acc: action.accuracy,
      }
    case 'set-round2-outcome':
      return {
        ...state,
        currentStep: 'reflect-2',
        round2Results: action.results,
        round2Acc: action.accuracy,
      }
    case 'reset-round2':
      return {
        ...state,
        currentStep: 'labeling-2',
        round2Labels: new Array(state.diverseData.length).fill(null),
        round2Results: [],
        round2Acc: 0,
      }
    case 'clear':
      return {
        ...createEmptyPersistedState(),
        hydrated: true,
        isInitializing: false,
        lastError: null,
      }
    default:
      return state
  }
}

export function PetStorySessionProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, createInitialState)

  const persistedState = useMemo<PetStoryPersistedState>(() => ({
    currentStep: state.currentStep,
    sessionId: state.sessionId,
    fixedTestSetId: state.fixedTestSetId,
    displayOrder: state.displayOrder,
    issuedAt: state.issuedAt,
    expiresAt: state.expiresAt,
    biasedData: state.biasedData,
    diverseData: state.diverseData,
    testData: state.testData,
    round1Labels: state.round1Labels,
    round2Labels: state.round2Labels,
    round1Results: state.round1Results,
    round2Results: state.round2Results,
    round1Acc: state.round1Acc,
    round2Acc: state.round2Acc,
  }), [
    state.currentStep,
    state.sessionId,
    state.fixedTestSetId,
    state.displayOrder,
    state.issuedAt,
    state.expiresAt,
    state.biasedData,
    state.diverseData,
    state.testData,
    state.round1Labels,
    state.round2Labels,
    state.round1Results,
    state.round2Results,
    state.round1Acc,
    state.round2Acc,
  ])

  useEffect(() => {
    if (shouldPersist(state)) {
      savePersistedPetStorySession(persistedState)
      return
    }

    clearPersistedPetStorySession()
  }, [persistedState, state])

  return (
    <PetStorySessionStateContext.Provider value={state}>
      <PetStorySessionDispatchContext.Provider value={dispatch}>
        {children}
      </PetStorySessionDispatchContext.Provider>
    </PetStorySessionStateContext.Provider>
  )
}

export function usePetStorySession() {
  const context = useContext(PetStorySessionStateContext)
  if (!context) {
    throw new Error('usePetStorySession must be used within PetStorySessionProvider')
  }
  return context
}

export function usePetStorySessionDispatch() {
  const context = useContext(PetStorySessionDispatchContext)
  if (!context) {
    throw new Error('usePetStorySessionDispatch must be used within PetStorySessionProvider')
  }
  return context
}