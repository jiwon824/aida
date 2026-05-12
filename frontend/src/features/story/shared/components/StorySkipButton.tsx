import { useNavigate } from 'react-router-dom'

type StorySkipButtonProps = {
  getDestination: () => string | Promise<string>
  targetLabel: string
}

export default function StorySkipButton({
  getDestination,
  targetLabel,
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
      {targetLabel} 건너뛰기
    </button>
  )
}
