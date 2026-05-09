import { useEffect, useMemo, useState } from "react";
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
import namiHelpSmileSrc from "@/assets/sprites/characters/nami/nami-help-smile.webp";
import namiCatSrc from "@/assets/sprites/characters/nami/namis-cat.webp";
import namiCat2Src from "@/assets/sprites/characters/nami/namis-cat2.webp";
import namiDogSrc from "@/assets/sprites/characters/nami/namis-dog.webp";
import PlayerSrc from "@/assets/sprites/characters/player/player_idle_1.webp";
import playerPortraitSrc from "@/assets/sprites/characters/portraits/player_portrait.webp";
import shelterBotBreakdownSrc from "@/assets/sprites/characters/bot/pet/animal_shelter_bot_pixel_break_down.webp";
import shelterBotObj1Src from "@/assets/sprites/characters/bot/pet/animal_shelter_bot_pixel_obj1.webp";
import shelterBotObj2Src from "@/assets/sprites/characters/bot/pet/animal_shelter_bot_pixel_obj2.webp";
import shelterBotObj3Src from "@/assets/sprites/characters/bot/pet/animal_shelter_bot_pixel_obj3.webp";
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
  const [botFrameIndex, setBotFrameIndex] = useState(0);
  const sceneId = SCENE_ORDER[index] as SceneId;
  const scene = PET_TRAIN2_COMPLETE_SCENES[sceneId];
  const isLastScene = index === SCENE_ORDER.length - 1;
  const isBotLearningScene = sceneId === "S107";
  const isBotLoopScene = ["S116", "S117", "S118", "S119", "S120"].includes(sceneId);
  const isBotObj3Scene = ["S121", "S122", "S123", "S123A", "S123B", "S124", "S125", "S126"].includes(sceneId);
  const isCatBadgeHeldScene = ["S112", "S113"].includes(sceneId);
  const isDogBadgeHeldScene = ["S110", "S111"].includes(sceneId);
  const isCat2BadgeHeldScene = ["S114", "S115", "S116"].includes(sceneId);
  const isMoodupScene = ["S110", "S111", "S112", "S113", "S114", "S115", "S116"].includes(sceneId);
  const namiSceneSrc = useMemo(() => {
    if (isMoodupScene) return namiHelpSmileSrc;
    return namiSadSrc;
  }, [isMoodupScene]);

  const narrator = useMemo(() => (scene.speaker ? scene.speaker : "아이"), [scene.speaker]);
  const speakerPortrait = useMemo(() => {
    if (scene.speaker === "아이") return aiIdleSrc;
    if (scene.speaker === "나미") return namiSadSrc;
    if (scene.speaker === "플레이어") return playerPortraitSrc;
    if (scene.speaker === "유치원 AI") return shelterBotBreakdownSrc;
    return undefined;
  }, [scene.speaker]);

  useEffect(() => {
    if (!isBotLoopScene) {
      setBotFrameIndex(0);
      return;
    }
    const timer = window.setInterval(() => {
      setBotFrameIndex((prev) => (prev + 1) % 3);
    }, 240);
    return () => {
      window.clearInterval(timer);
    };
  }, [isBotLoopScene]);

  const botSceneSrc = useMemo(() => {
    if (isBotObj3Scene) return shelterBotObj3Src;
    if (!isBotLoopScene) return shelterBotObj1Src;
    if (botFrameIndex === 1) return shelterBotObj2Src;
    if (botFrameIndex === 2) return shelterBotObj3Src;
    return shelterBotObj1Src;
  }, [botFrameIndex, isBotLoopScene, isBotObj3Scene]);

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
                <img src={PlayerSrc} alt="플레이어" />
              </div>
              <div className="pet-intro-actor actor-ai pet-train2-complete-ai" aria-label="아이 위치">
                <img src={aiIdleSrc} alt="아이" />
              </div>
              <div className="pet-intro-actor actor-nami train-round1-nami pet-discovery-nami-s066-position nami-actor-wrapper" aria-label="나미 위치">
                <img src={namiSceneSrc} alt="나미" className="pet-discovery-nami-image is-sad" />
              </div>
              <div
                className={`pet-intro-actor train-round1-pet-badge-size train-round1-cat-badge${isCatBadgeHeldScene ? "" : " is-cat-lowered"}`}
                aria-hidden="true"
              >
                <img src={namiCatSrc} alt="" />
              </div>
              <div
                className={`pet-intro-actor train-round1-pet-badge-size train-round1-cat2-badge${isCat2BadgeHeldScene ? "" : " is-cat-lowered"}`}
                aria-hidden="true"
              >
                <img src={namiCat2Src} alt="" />
              </div>
              <div
                className={`pet-intro-actor train-round1-pet-badge-size train-round1-dog-badge${isDogBadgeHeldScene ? "" : " is-dog-lowered"}`}
                aria-hidden="true"
              >
                <img src={namiDogSrc} alt="" />
              </div>
              <div
                className={`pet-intro-actor actor-bot train-round1-bot pet-discovery-robot-container${isBotLearningScene ? " is-learning" : ""}`}
                aria-label="유치원 AI 위치"
              >
                <span className="data-particles data-particles-layer-b" aria-hidden="true" />
                <span className="data-particles data-particles-layer-c" aria-hidden="true" />
                <span className="data-particles" aria-hidden="true" />
                <img src={botSceneSrc} alt="유치원 AI" className="pet-discovery-bot-sprite actor-robot" />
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



