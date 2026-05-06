import type { StoryChoice as StoryChoiceType } from '../../types'

type StoryChoiceProps = {
  choices: StoryChoiceType[]
  onSelect: (choiceId: string) => void
}

export default function StoryChoice({ choices, onSelect }: StoryChoiceProps) {
  return (
    <div className="story-choice-grid">
      {choices.map((choice) => (
        <button
          className="story-choice-card"
          key={choice.id}
          type="button"
          onClick={() => onSelect(choice.id)}
        >
          <strong>{choice.label}</strong>
          <span>{choice.feedback}</span>
        </button>
      ))}
    </div>
  )
}
