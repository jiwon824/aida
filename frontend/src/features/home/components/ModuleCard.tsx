import { Link } from 'react-router-dom'

type ModuleCardProps = {
  to: string
  title: string
  description: string
  iconSrc: string
  tone?: 'featured' | 'default'
}

export default function ModuleCard({
  to,
  title,
  description,
  iconSrc,
  tone = 'default',
}: ModuleCardProps) {
  return (
    <Link to={to} className={`module-card ${tone === 'featured' ? 'featured' : ''}`}>
      <span className="module-card-visual" aria-hidden="true">
        <img className="module-card-icon" src={iconSrc} alt="" />
      </span>
      <span className="module-card-copy">
        <h3>{title}</h3>
        <span className="module-card-description">{description}</span>
      </span>
    </Link>
  )
}
