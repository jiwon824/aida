import residentBgSrc from '@/assets/images/story/rag/rag-2/a-bg.webp'
import residentIconSrc from '@/assets/images/story/rag/rag-2/a-icon.webp'
import residentTitleSrc from '@/assets/images/story/rag/rag-2/a-title.webp'
import rumorBgSrc from '@/assets/images/story/rag/rag-2/b-bg.webp'
import rumorIconSrc from '@/assets/images/story/rag/rag-2/b-icon.webp'
import rumorTitleSrc from '@/assets/images/story/rag/rag-2/b-title.webp'
import emptyBgSrc from '@/assets/images/story/rag/rag-2/c-bg.webp'
import emptyIconSrc from '@/assets/images/story/rag/rag-2/c-icon.webp'
import emptyTitleSrc from '@/assets/images/story/rag/rag-2/c-title.webp'

import type { RagMissionCard } from '../data/ragMissionCards'

type RagSourceCardProps = {
  card: RagMissionCard
  selected?: boolean
  disabled?: boolean
  compact?: boolean
  onSelect?: (cardId: RagMissionCard['id']) => void
}

const visualByCard = {
  resident: {
    title: residentTitleSrc,
    icon: residentIconSrc,
    bg: residentBgSrc,
  },
  rumor: {
    title: rumorTitleSrc,
    icon: rumorIconSrc,
    bg: rumorBgSrc,
  },
  empty: {
    title: emptyTitleSrc,
    icon: emptyIconSrc,
    bg: emptyBgSrc,
  },
} satisfies Record<RagMissionCard['id'], { title: string; icon: string; bg: string }>

export default function RagSourceCard({
  card,
  selected = false,
  disabled = false,
  compact = false,
  onSelect,
}: RagSourceCardProps) {
  const visual = visualByCard[card.id]
  const className = [
    'rag-source-card',
    `type-${card.id}`,
    selected ? 'selected' : '',
    disabled ? 'disabled' : '',
    compact ? 'compact' : '',
  ].filter(Boolean).join(' ')

  return (
    <button
      type="button"
      className={className}
      aria-pressed={selected}
      disabled={disabled}
      onClick={() => onSelect?.(card.id)}
    >
      <img className="rag-source-card-bg" src={visual.bg} alt="" aria-hidden="true" />
      <img className="rag-source-card-title-image" src={visual.title} alt="" aria-hidden="true" />
      <img className="rag-source-card-icon" src={visual.icon} alt="" aria-hidden="true" />
      <span className="rag-source-card-title">{card.title}</span>
      <span className="rag-source-card-description">{card.description}</span>
      {!compact ? (
        <span className="rag-source-card-details">
          {card.details.map((detail) => (
            <span className="rag-source-card-detail" key={detail}>
              {detail}
            </span>
          ))}
        </span>
      ) : null}
    </button>
  )
}
