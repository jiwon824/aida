import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import shelterBackground from "@/assets/images/story/pet/animal_shelter_background.webp";
import StoryMiniGameShell from "@/features/story/shared/components/StoryMiniGameShell";
import aiIdleSrc from "@/assets/sprites/characters/ai/ai-idle-1.webp";
import namiSadSrc from "@/assets/sprites/characters/nami/nami-sad.webp";
import tempUserSrc from "@/assets/sprites/characters/temp_user.webp";
import shelterBotBreakdownSrc from "@/assets/sprites/characters/bot/pet/animal_shelter_bot_pixel_break_down.webp";
import PetStoryRouteGuard from "@/features/story/pet/components/PetStoryRouteGuard";
import PetDiscoveryChoicePanel from "@/features/story/pet/pages/discovery/components/PetDiscoveryChoicePanel";
import PetDiscoverySceneRenderer from "@/features/story/pet/pages/discovery/components/PetDiscoverySceneRenderer";
import {
  BRANCH_END_NEXT,
  CHOICE_START,
  DEFAULT_NEXT,
  PET_DISCOVERY_SCENES,
  type Choice,
  type SceneId,
} from "@/features/story/pet/pages/discovery/discovery.script";

import "@/features/story/shared/story.css";
import "@/features/story/pet/story-pet.css";

type PetDiscoveryPageProps = {
  onComplete?: () => void;
};

export default function PetDiscoveryPage({ onComplete }: PetDiscoveryPageProps) {
  const navigate = useNavigate();
  const [currentSceneId, setCurrentSceneId] = useState<SceneId>("S079");
  const scene = PET_DISCOVERY_SCENES[currentSceneId];
  const isChoiceScene = currentSceneId === "S088";
  const isLastScene = currentSceneId === "S103";

  const narrator = useMemo(() => (scene.speaker ? scene.speaker : "아이"), [scene.speaker]);
  const speakerPortrait = useMemo(() => {
    if (scene.speaker === "아이") return aiIdleSrc;
    if (scene.speaker === "나미" || scene.speaker === null) return namiSadSrc;
    if (scene.speaker === "플레이어") return tempUserSrc;
    if (scene.speaker === "유치원 AI") return shelterBotBreakdownSrc;
    return undefined;
  }, [scene.speaker]);

  const handleSelectChoice = (choice: Choice) => {
    setCurrentSceneId(CHOICE_START[choice]);
  };

  const handleAdvance = () => {
    if (currentSceneId === "S103") {
      if (onComplete) {
        onComplete();
      } else {
        navigate("/story/pet/train2/temp");
      }
      return;
    }

    if (currentSceneId in BRANCH_END_NEXT) {
      const next = BRANCH_END_NEXT[currentSceneId as keyof typeof BRANCH_END_NEXT];
      setCurrentSceneId(next);
      return;
    }

    const next = DEFAULT_NEXT[currentSceneId];
    if (next) {
      setCurrentSceneId(next);
    }
  };

  return (
    <PetStoryRouteGuard requireDatasets requireRoundOneOutcome>
      <main className="story-page">
        <StoryMiniGameShell>
          <section className="story-scene-frame dialogue pet-discovery-scene">
          <div className="story-scene-background pet-intro-background" aria-hidden="true">
            <img className="pet-intro-background-image" src={shelterBackground} alt="" />
            <div className="pet-intro-actor actor-player pet-discovery-player" aria-label="플레이어 위치">
              <img src={tempUserSrc} alt="플레이어" />
            </div>
            <div className="pet-intro-actor actor-ai pet-discovery-ai" aria-label="아이 위치">
              <img src={aiIdleSrc} alt="아이" />
            </div>
            <div className="pet-intro-actor actor-nami pet-discovery-nami" aria-label="나미 위치">
              <img src={namiSadSrc} alt="나미" />
            </div>
            <div className="pet-intro-actor actor-bot pet-discovery-bot" aria-label="유치원 AI 위치">
              <img src={shelterBotBreakdownSrc} alt="유치원 AI" />
            </div>
          </div>

            <div className="story-scene-content">
              <PetDiscoverySceneRenderer
                scene={scene}
                characterName={narrator}
                characterImageSrc={speakerPortrait}
                canAdvance={!isChoiceScene}
                onAdvance={handleAdvance}
                advanceDisabled={isChoiceScene}
                advanceLabel={isLastScene ? "완료" : "다음"}
              />

              {isChoiceScene ? <PetDiscoveryChoicePanel onSelect={handleSelectChoice} /> : null}
            </div>
          </section>
        </StoryMiniGameShell>
      </main>
    </PetStoryRouteGuard>
  );
}

