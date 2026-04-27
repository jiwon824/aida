type ProfileStatusPanelProps = {
  title: string
  message: string
  isError?: boolean
}

export default function ProfileStatusPanel({ title, message, isError = false }: ProfileStatusPanelProps) {
  return (
    <section className="profile-shell modal-9slice">
      <div className="label-header">
        <div className="lh-left" />
        <div className="lh-mid">{title}</div>
        <div className="lh-right" />
      </div>
      <div className={isError ? 'profile-loading error' : 'profile-loading'}>{message}</div>
    </section>
  )
}