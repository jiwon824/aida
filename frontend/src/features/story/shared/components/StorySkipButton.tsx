import { useNavigate } from 'react-router-dom'

type StorySkipButtonProps = {
  getDestination: () => string | Promise<string>
  label: string
}

export default function StorySkipButton({
  getDestination,
  label,
}: StorySkipButtonProps) {
  const navigate = useNavigate()

  const handleSkip = async () => {
    const destination = await getDestination()
    navigate(destination)
  }

  return (
    <button
      className="story-skip-action"
      type="button"
      onClick={() => {
        void handleSkip()
      }}
    >
      {label}
    </button>
  )
}
