import AiGuideBubble from './AiGuideBubble'
import type { GuideTone } from './guideTypes'

type AiGuidePanelProps = {
  tone?: GuideTone
  title: string
  message: string
  children?: React.ReactNode
}

export default function AiGuidePanel({
  tone = 'neutral',
  title,
  message,
  children,
}: AiGuidePanelProps) {
  return (
    <section className="ai-guide-panel">
      <AiGuideBubble tone={tone} title={title} message={message} />
      {children ? <div className="ai-guide-panel-body">{children}</div> : null}
    </section>
  )
}
