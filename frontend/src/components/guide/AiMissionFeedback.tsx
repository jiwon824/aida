import type { GuideTone } from './guideTypes'

import './guide.css'

type AiMissionFeedbackProps = {
  tone: Extract<GuideTone, 'mission' | 'hint' | 'success' | 'warning'>
  label: string
  children: React.ReactNode
}

export default function AiMissionFeedback({
  tone,
  label,
  children,
}: AiMissionFeedbackProps) {
  return (
    <div className={`ai-mission-feedback ${tone}`}>
      <strong>{label}</strong>
      <p>{children}</p>
    </div>
  )
}
