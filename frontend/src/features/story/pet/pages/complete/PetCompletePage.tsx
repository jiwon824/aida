import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { completeLearningScenario, fetchLearningScenarioProgress } from "@/api/learningScenarios";
import shelterBackground from "@/assets/images/story/pet/animal_shelter_background.webp";
import StoryMiniGameShell from "@/features/story/shared/components/StoryMiniGameShell";
import StoryDialoguePanel from "@/features/story/shared/components/StoryDialoguePanel";
import {
  StoryCharacterDialogueLeft,
  StoryCharacterDialogueRight,
} from "@/features/story/shared/components/StoryCharacterDialogue";
import aiIdleSrc from "@/assets/sprites/characters/ai/ai-idle-1.webp";
import namiSadSrc from "@/assets/sprites/characters/nami/nami-sad.webp";
import tempUserSrc from "@/assets/sprites/characters/temp_user.webp";
import shelterBotBreakdownSrc from "@/assets/sprites/characters/bot/pet/animal_shelter_bot_pixel_break_down.webp";
import PetFixedStage from "@/features/story/pet/components/PetFixedStage";
import { resolveStoryCompletionDestination } from "@/features/story/utils/storyCompletionDestination";
import { useAuth } from "@/hooks/useAuth";
import {
  PET_TRAIN2_COMPLETE_SCENES,
  SCENE_ORDER,
  type SceneId,
} from "./complete.script";

import "@/features/story/shared/story.css";
import "@/features/story/pet/css/story-pet.css";

const ZOOM_OUT_DURATION_MS = 900;

type PetCompletePageProps = {
  onComplete?: () => void;
};

export default function PetCompletePage({ onComplete }: PetCompletePageProps) {
  const navigate = useNavigate();
  const { user, refreshSession } = useAuth();
  const [index, setIndex] = useState(0);
  const [isZoomingOut, setIsZoomingOut] = useState(false);
  const sceneId = SCENE_ORDER[index] as SceneId;
  const scene = PET_TRAIN2_COMPLETE_SCENES[sceneId];
  const isLastScene = index === SCENE_ORDER.length - 1;

  const narrator = useMemo(() => (scene.speaker ? scene.speaker : "아이"), [scene.speaker]);
  const speakerPortrait = useMemo(() => {
    if (scene.speaker === "아이") return aiIdleSrc;
    if (scene.speaker === "나미") return namiSadSrc;
    if (scene.speaker === "플레이어") return tempUserSrc;
    if (scene.speaker === "유치원 AI") return shelterBotBreakdownSrc;
    return undefined;
  }, [scene.speaker]);

  const finishPetStory = async () => {
    if (onComplete) {
      onComplete();
      return;
    }

    const authenticated = user ? true : await refreshSession();

    if (!authenticated) {
      navigate("/story/onboarding", { replace: true });
      return;
    }

    const destination = await resolveStoryCompletionDestination(
      "authenticated",
      "PET",
      completeLearningScenario,
      fetchLearningScenarioProgress,
    );

    navigate(destination, { replace: true });
  };

  const goNext = () => {
    if (isZoomingOut) return;

    if (!isLastScene) {
      setIndex((prev) => prev + 1);
      return;
    }

    setIsZoomingOut(true);
    window.setTimeout(() => {
      void finishPetStory();
    }, ZOOM_OUT_DURATION_MS);
  };

  return (
    <main className="story-page">
      <StoryMiniGameShell>
        <section className={`story-scene-frame dialogue pet-train2-complete-scene${isZoomingOut ? " is-zooming-out" : ""}`}>
          <PetFixedStage>
            <div className="story-scene-background pet-intro-background" aria-hidden="true">
              <img className="pet-intro-background-image" src={shelterBackground} alt="" />
              <div className="pet-intro-actor actor-player pet-train2-complete-player" aria-label="플레이어 위치">
                <img src={tempUserSrc} alt="플레이어" />
              </div>
              <div className="pet-intro-actor actor-ai pet-train2-complete-ai" aria-label="아이 위치">
                <img src={aiIdleSrc} alt="아이" />
              </div>
              <div className="pet-intro-actor actor-nami pet-train2-complete-nami" aria-label="나미 위치">
                <img src={namiSadSrc} alt="나미" />
              </div>
              <div className="pet-intro-actor actor-bot pet-train2-complete-bot" aria-label="유치원 AI 위치">
                <img src={shelterBotBreakdownSrc} alt="유치원 AI" />
              </div>
            </div>
          </PetFixedStage>

          <div className="story-scene-content">
            {scene.speaker === null ? (
              <StoryDialoguePanel
                canAdvance={!isZoomingOut}
                onAdvance={goNext}
                advanceDisabled={isZoomingOut}
                advanceLabel={isLastScene ? "완료" : "다음"}
              >
                <p className="story-dialogue-text">{scene.subtitle}</p>
              </StoryDialoguePanel>
            ) : scene.speaker === "플레이어" ? (
              <StoryCharacterDialogueRight
                characterName={narrator}
                characterImageSrc={speakerPortrait}
                canAdvance={!isZoomingOut}
                onAdvance={goNext}
                advanceDisabled={isZoomingOut}
                advanceLabel={isLastScene ? "완료" : "다음"}
              >
                <p className="story-dialogue-text">{scene.subtitle}</p>
              </StoryCharacterDialogueRight>
            ) : (
              <StoryCharacterDialogueLeft
                characterName={narrator}
                characterImageSrc={speakerPortrait}
                canAdvance={!isZoomingOut}
                onAdvance={goNext}
                advanceDisabled={isZoomingOut}
                advanceLabel={isLastScene ? "완료" : "다음"}
              >
                <p className="story-dialogue-text">{scene.subtitle}</p>
              </StoryCharacterDialogueLeft>
            )}
          </div>
        </section>
      </StoryMiniGameShell>
    </main>
  );
}


