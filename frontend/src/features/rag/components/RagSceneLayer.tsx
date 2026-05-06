type RagSceneLayerProps = {
  children: React.ReactNode
}

export default function RagSceneLayer({ children }: RagSceneLayerProps) {
  return (
    <div className="rag-scene-layer" aria-hidden="true">
      {children}
    </div>
  )
}
