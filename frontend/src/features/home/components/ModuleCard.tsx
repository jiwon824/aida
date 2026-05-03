import { Link } from 'react-router-dom'

type ModuleCardProps = {
  to: string
  icon: string
  title: string
  description: string
  ctaLabel: string
}

export default function ModuleCard({ to, icon, title, description, ctaLabel }: ModuleCardProps) {
  return (
    <Link to={to} className="module-card">
      <span className="icon" aria-hidden="true">{icon}</span>
      <h3>{title}</h3>
      <p>{description}</p>
      <span className="module-card-cta">{ctaLabel}</span>
    </Link>
  )
}
