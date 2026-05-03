type StoryMiniGameShellProps = {
  progressLabel: string
  children: React.ReactNode
}

export default function StoryMiniGameShell({
  progressLabel,
  children,
}: StoryMiniGameShellProps) {
  return (
    <div className="story-mini-game-shell">
      <div className="story-progress-pill">{progressLabel}</div>
      {children}
    </div>
  )
}
