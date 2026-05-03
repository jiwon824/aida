import { Link } from 'react-router-dom'

type ModuleCardProps = {
  to: string
  title: string
}

export default function ModuleCard({ to, title }: ModuleCardProps) {
  return (
    <Link to={to} className="module-card">
      <h3>{title}</h3>
    </Link>
  )
}
