import aiGuideSrc from '@/assets/sprites/characters/ai/ai-sitting.png'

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
      <div className="pet-guide-bubble">
        <span className="pet-guide-title">{title}</span>
        <p>{message}</p>
        {detail ? <small>{detail}</small> : null}
      </div>
      <img className="pet-guide-character" src={aiGuideSrc} alt="안내하는 아이" />
    </aside>
  )
}