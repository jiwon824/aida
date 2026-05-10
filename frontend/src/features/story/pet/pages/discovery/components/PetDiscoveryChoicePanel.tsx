import type { Choice } from "@/features/story/pet/pages/discovery/discovery.script";

type PetDiscoveryChoicePanelProps = {
  onSelect: (choice: Choice) => void;
};

const CHOICES: Array<{ id: Choice; label: string }> = [
  { id: 1, label: "사진 크기가 제각각이라서" },
  { id: 2, label: "흰 강아지/검은 고양이 예시만 보고 배워서" },
  { id: 3, label: "AI가 강아지를 싫어해서" },
];

export default function PetDiscoveryChoicePanel({ onSelect }: PetDiscoveryChoicePanelProps) {
  return (
    <div className="pet-discovery-choice-panel" role="group" aria-label="원인 선택">
      <p className="pet-discovery-choice-title">유치원 AI가 헷갈린 원인은?</p>
      {CHOICES.map((choice) => (
        <button
          key={choice.id}
          type="button"
          className="pet-discovery-choice-button"
          onClick={() => onSelect(choice.id)}
        >
          <span className="pet-discovery-choice-badge" aria-hidden="true">
            {choice.id}
          </span>
          <span className="pet-discovery-choice-copy">{choice.label}</span>
        </button>
      ))}
    </div>
  );
}
