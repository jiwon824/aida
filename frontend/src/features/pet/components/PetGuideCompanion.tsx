import aiGuideSrc from '@/assets/sprites/characters/ai/ai-idle-6.webp'

interface PetGuideCompanionProps {
  title?: string
  message: string
  detail?: string
  tone?: 'warm' | 'green' | 'blue'
}

export default function PetGuideCompanion({
  title = '아이의 한마디',
  message,
  detail,
  tone = 'warm',
}: PetGuideCompanionProps) {
  return (
    <aside className={`pet-guide-companion ${tone}`} aria-label="아이 안내">
      <img className="pet-guide-character" src={aiGuideSrc} alt="" aria-hidden="true" />
      <div className="pet-guide-bubble">
        <strong className="pet-guide-title">{title}</strong>
        <p>{message}</p>
        {detail ? <small>{detail}</small> : null}
      </div>
    </aside>
  )
}