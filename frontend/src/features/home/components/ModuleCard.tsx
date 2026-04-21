import { Link } from 'react-router-dom'

type ModuleCardProps = {
  to: string
  icon: string
  title: string
  description: string
}

export default function ModuleCard({ to, icon, title, description }: ModuleCardProps) {
  return (
    <Link to={to} className="module-card">
      <span className="icon" aria-hidden="true">{icon}</span>
      <h3>{title}</h3>
      <p>{description}</p>
    </Link>
  )
}
