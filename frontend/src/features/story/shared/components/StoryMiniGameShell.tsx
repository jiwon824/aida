type StoryMiniGameShellProps = {
  children: React.ReactNode
}

export default function StoryMiniGameShell({
  children,
}: StoryMiniGameShellProps) {
  return (
    <div className="story-mini-game-shell">
      {children}
    </div>
  )
}
