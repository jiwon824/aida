export type RagCharacterPosition = 'left' | 'center' | 'right'
export type RagCharacterSize = 'sm' | 'md' | 'lg'

type RagCharacterSlotProps = {
  name: string
  src: string
  alt?: string
  position: RagCharacterPosition
  size?: RagCharacterSize
}

export default function RagCharacterSlot({
  name,
  src,
  alt,
  position,
  size = 'md',
}: RagCharacterSlotProps) {
  return (
    <div
      className={`rag-character-slot position-${position} size-${size}`}
      data-character={name}
    >
      <img
        className="rag-character-image"
        src={src}
        alt={alt ?? ''}
        draggable="false"
      />
    </div>
  )
}
