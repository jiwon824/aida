import type { Choice } from "@/features/story/pet/pages/discovery/discovery.script";

type PetDiscoveryChoicePanelProps = {
  onSelect: (choice: Choice) => void;
};

export default function PetDiscoveryChoicePanel({ onSelect }: PetDiscoveryChoicePanelProps) {
  return (
    <div className="pet-discovery-choice-panel" role="group" aria-label="원인 선택">
      <p className="pet-discovery-choice-title">유치원 AI가 헷갈린 원인은?</p>
      <button type="button" className="pet-discovery-choice-button" onClick={() => onSelect(1)}>
        1. 사진 크기가 제각각이라서
      </button>
      <button type="button" className="pet-discovery-choice-button" onClick={() => onSelect(2)}>
        2. 흰 강아지/검은 고양이 예시만 보고 배워서
      </button>
      <button type="button" className="pet-discovery-choice-button" onClick={() => onSelect(3)}>
        3. AI가 강아지를 싫어해서
      </button>
    </div>
  );
}



