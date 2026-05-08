type StoryBlobPanelProps = {
  children: React.ReactNode
  className?: string
}

function getBlobPanelClassName(kind: 'title' | 'card', className?: string) {
  return `story-blob-panel story-blob-${kind}${className ? ` ${className}` : ''}`
}

export function StoryBlobTitle({ children, className }: StoryBlobPanelProps) {
  return <div className={getBlobPanelClassName('title', className)}>{children}</div>
}

export function StoryBlobCard({ children, className }: StoryBlobPanelProps) {
  return <div className={getBlobPanelClassName('card', className)}>{children}</div>
}
