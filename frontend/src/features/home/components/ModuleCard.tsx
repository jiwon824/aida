import { Link } from 'react-router-dom'

type ModuleCardProps = {
  to: string
  title: string
  iconLabel: string
}

export default function ModuleCard({ to, title, iconLabel }: ModuleCardProps) {
  return (
    <Link to={to} className="module-card">
      <span className="module-card-icon" aria-hidden="true">
        {iconLabel}
      </span>
      <h3>{title}</h3>
    </Link>
  )
}
