import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

type SfxContextValue = {
  sfxMuted: boolean
  sfxVolume: number
  setSfxMuted: (muted: boolean) => void
  setSfxVolume: (volume: number) => void
  toggleSfxMuted: () => void
}

const SfxContext = createContext<SfxContextValue | null>(null)

export function SfxProvider({ children }: { children: ReactNode }) {
  const [sfxMuted, setSfxMuted] = useState(false)
  const [sfxVolume, setSfxVolumeState] = useState(0.5)

  const setSfxVolume = useCallback((nextVolume: number) => {
    setSfxVolumeState(Math.min(1, Math.max(0, nextVolume)))
  }, [])

  const toggleSfxMuted = useCallback(() => {
    setSfxMuted((prev) => !prev)
  }, [])

  const value = useMemo(
    () => ({ sfxMuted, sfxVolume, setSfxMuted, setSfxVolume, toggleSfxMuted }),
    [sfxMuted, sfxVolume, setSfxVolume, toggleSfxMuted],
  )

  return <SfxContext.Provider value={value}>{children}</SfxContext.Provider>
}

export function useSfxControls() {
  const ctx = useContext(SfxContext)
  if (!ctx) throw new Error('useSfxControls must be used within SfxProvider.')
  return ctx
}
