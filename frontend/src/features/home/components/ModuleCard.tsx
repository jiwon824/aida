import { Link } from 'react-router-dom'

type ModuleCardProps = {
  to: string
  title: string
  eyebrow: string
  description: string
  iconLabel: string
  tone?: 'featured' | 'default'
}

export default function ModuleCard({
  to,
  title,
  eyebrow,
  description,
  iconLabel,
  tone = 'default',
}: ModuleCardProps) {
  return (
    <Link to={to} className={`module-card ${tone === 'featured' ? 'featured' : ''}`}>
      <span className="module-card-eyebrow">{eyebrow}</span>
      <span className="module-card-icon" aria-hidden="true">
        {iconLabel}
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
    </Link>
  )
}
