import { useNavigate } from 'react-router-dom'

type StoryHomeButtonProps = {
  label?: string
}

export default function StoryHomeButton({
  label = '홈으로',
}: StoryHomeButtonProps) {
  const navigate = useNavigate()

  return (
    <button
      className="experience-home-button"
      type="button"
      onClick={() => navigate('/home')}
    >
      {label}
    </button>
  )
}
