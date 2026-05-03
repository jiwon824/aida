import { GUIDE_CHARACTER, getGuideToneLabel, type GuideTone } from './guideTypes'

import './guide.css'

type AiGuideBubbleProps = {
  tone?: GuideTone
  title?: string
  message: string
}

export default function AiGuideBubble({
  tone = 'neutral',
  title,
  message,
}: AiGuideBubbleProps) {
  return (
    <aside className={`ai-guide-bubble ${tone}`} aria-label={`${GUIDE_CHARACTER.name} ${getGuideToneLabel(tone)}`}>
      <div className="ai-guide-avatar" aria-hidden="true">
        <span>AI</span>
      </div>
      <div className="ai-guide-copy">
        <span className="ai-guide-kicker">{getGuideToneLabel(tone)}</span>
        {title ? <strong>{title}</strong> : null}
        <p>{message}</p>
      </div>
    </aside>
  )
}
