import type { RagMissionCard } from '../data/ragMissionCards'

type RagSourceCardProps = {
  card: RagMissionCard
  selected?: boolean
  disabled?: boolean
  onSelect?: (cardId: RagMissionCard['id']) => void
}

export default function RagSourceCard({
  card,
  selected = false,
  disabled = false,
  onSelect,
}: RagSourceCardProps) {
  const className = [
    'rag-source-card',
    `type-${card.id}`,
    selected ? 'selected' : '',
    disabled ? 'disabled' : '',
  ].filter(Boolean).join(' ')

  return (
    <button
      type="button"
      className={className}
      aria-pressed={selected}
      disabled={disabled}
      onClick={() => onSelect?.(card.id)}
    >
      <span className="rag-source-card-title">{card.title}</span>
      <span className="rag-source-card-description">{card.description}</span>
      <span className="rag-source-card-details">
        {card.details.map((detail) => (
          <span className="rag-source-card-detail" key={detail}>
            {detail}
          </span>
        ))}
      </span>
      <span className="rag-source-card-helper">{card.helperText}</span>
    </button>
  )
}
