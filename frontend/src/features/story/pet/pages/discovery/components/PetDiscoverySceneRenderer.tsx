import StoryDialoguePanel from "@/features/story/shared/components/StoryDialoguePanel";
import {
  StoryCharacterDialogueLeft,
  StoryCharacterDialogueRight,
} from "@/features/story/shared/components/StoryCharacterDialogue";
import type { PetDiscoveryScene } from "@/features/story/pet/pages/discovery/discovery.script";

type PetDiscoverySceneRendererProps = {
  scene: PetDiscoveryScene;
  characterName: string;
  characterImageSrc?: string;
  portraitClassName?: string;
  portraitBottomOffset?: string;
  canAdvance: boolean;
  onAdvance: () => void;
  advanceDisabled?: boolean;
  advanceLabel?: string;
};

export default function PetDiscoverySceneRenderer({
  scene,
  characterName,
  characterImageSrc,
  portraitClassName,
  portraitBottomOffset,
  canAdvance,
  onAdvance,
  advanceDisabled = false,
  advanceLabel,
}: PetDiscoverySceneRendererProps) {
  if (scene.speaker === null) {
    return (
      <StoryDialoguePanel
        canAdvance={canAdvance}
        onAdvance={onAdvance}
        advanceDisabled={advanceDisabled}
        advanceLabel={advanceLabel}
      >
        <p className="story-dialogue-text">{scene.subtitle}</p>
      </StoryDialoguePanel>
    );
  }

  if (scene.speaker === "플레이어") {
    return (
      <StoryCharacterDialogueRight
        characterName={characterName}
        characterImageSrc={characterImageSrc}
        portraitClassName={portraitClassName}
        portraitBottomOffset={portraitBottomOffset}
        canAdvance={canAdvance}
        onAdvance={onAdvance}
        advanceDisabled={advanceDisabled}
        advanceLabel={advanceLabel}
      >
        <p className="story-dialogue-text">{scene.subtitle}</p>
      </StoryCharacterDialogueRight>
    );
  }

  return (
    <StoryCharacterDialogueLeft
      characterName={characterName}
      characterImageSrc={characterImageSrc}
      portraitClassName={portraitClassName}
      portraitBottomOffset={portraitBottomOffset}
      canAdvance={canAdvance}
      onAdvance={onAdvance}
      advanceDisabled={advanceDisabled}
      advanceLabel={advanceLabel}
    >
      <p className="story-dialogue-text">{scene.subtitle}</p>
    </StoryCharacterDialogueLeft>
  );
}


