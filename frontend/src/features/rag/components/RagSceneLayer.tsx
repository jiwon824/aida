type RagSceneLayerProps = {
  children: React.ReactNode
  className?: string
}

export default function RagSceneLayer({ children, className }: RagSceneLayerProps) {
  return (
    <div className={`rag-scene-layer${className ? ` ${className}` : ''}`} aria-hidden="true">
      {children}
    </div>
  )
}
