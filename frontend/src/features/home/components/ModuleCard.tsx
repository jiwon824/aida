import { Link } from 'react-router-dom'

type ModuleCardProps = {
  to: string
  badge: string
  title: string
  description: string
}

export default function ModuleCard({ to, badge, title, description }: ModuleCardProps) {
  return (
    <Link to={to} className="module-card">
      <span className="module-card-badge">{badge}</span>
      <h3>{title}</h3>
      <p>{description}</p>
    </Link>
  )
}
