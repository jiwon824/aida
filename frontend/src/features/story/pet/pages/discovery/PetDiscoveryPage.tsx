import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { completeLearningScenario } from "@/api/learningScenarios";
import shelterBackground from "@/assets/images/story/pet/animal_shelter_background.webp";
import StoryMiniGameShell from "@/features/story/shared/components/StoryMiniGameShell";
import StorySkipButton from "@/features/story/shared/components/StorySkipButton";
import StoryHomeButton from "@/features/story/shared/components/StoryHomeButton";
import aiIdleSrc from "@/assets/sprites/characters/ai/ai-idle-1.webp";
import aiIdlePortraitSrc from "@/assets/sprites/characters/portraits/ai-idle-1.webp";
import namiSadSrc from "@/assets/sprites/characters/nami/nami-sad.webp";
import namiIdle1Src from "@/assets/sprites/characters/nami/nami-idle-1.webp";
import namiHelpSmileSrc from "@/assets/sprites/characters/nami/nami-help-smile.webp";
import namiHelpSrc from "@/assets/sprites/characters/nami/nami-help.webp";
import namiHelp2Src from "@/assets/sprites/characters/nami/nami-help2.webp";
import namiSadPortraitSrc from "@/assets/sprites/characters/portraits/nami-sad.webp";
import namiIdle1PortraitSrc from "@/assets/sprites/characters/portraits/nami-idle-1.webp";
import namiHelpSmilePortraitSrc from "@/assets/sprites/characters/portraits/nami-help-smile.webp";
import namiHelpPortraitSrc from "@/assets/sprites/characters/portraits/nami-help.webp";
import namiHelp2PortraitSrc from "@/assets/sprites/characters/portraits/nami-help2.webp";
import namiCatSrc from "@/assets/sprites/characters/nami/namis-cat.webp";
import namiDogSrc from "@/assets/sprites/characters/nami/namis-dog.webp";
import shelterBotBreakdownSrc from "@/assets/sprites/characters/bot/pet/animal_shelter_bot_pixel_break_down.webp";
import shelterBotObj1Src from "@/assets/sprites/characters/bot/pet/animal_shelter_bot_pixel_obj1.webp";
import shelterBotWorriedSrc from "@/assets/sprites/characters/bot/pet/animal_shelter_bot_worried.webp";
import shelterBotBreakdownPortraitSrc from "@/assets/sprites/characters/portraits/animal_shelter_bot_pixel_break_down.webp";
import shelterBotObj1PortraitSrc from "@/assets/sprites/characters/portraits/animal_shelter_bot_pixel_obj1.webp";
import shelterBotWorriedPortraitSrc from "@/assets/sprites/characters/portraits/animal_shelter_bot_worried.webp";
import PetFixedStage from "@/features/story/pet/components/PetFixedStage";
import PetStoryRouteGuard from "@/features/story/pet/components/PetStoryRouteGuard";
import PetDiscoveryChoicePanel from "@/features/story/pet/pages/discovery/components/PetDiscoveryChoicePanel";
import PetDiscoverySceneRenderer from "@/features/story/pet/pages/discovery/components/PetDiscoverySceneRenderer";
import useAdvanceOnSpace from "@/features/story/shared/hooks/useAdvanceOnSpace";
import { resolveStorySkipDestination } from "@/features/story/utils/storySkipNavigation";
import {
  getPlayerCharacterAssets,
  getPlayerCharacterPortraitClassName,
} from "@/features/story/utils/playerCharacterAssets";
import { useSFX } from "@/features/story/shared/hooks/useSFX";
import { useAuth } from "@/hooks/useAuth";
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
  initialSceneId?: SceneId;
};

const QUIZ_SCENE_ID: SceneId = "S088";
const LAST_SCENE_ID: SceneId = "S104";

export default function PetDiscoveryPage({ onComplete, initialSceneId = "S079" }: PetDiscoveryPageProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentSceneId, setCurrentSceneId] = useState<SceneId>(initialSceneId);
  const [isBotLearningFadeout, setIsBotLearningFadeout] = useState(false);
  const { playSFX } = useSFX();

  const scene = PET_DISCOVERY_SCENES[currentSceneId];
  const playerAssets = getPlayerCharacterAssets(user?.selectedCharacter?.characterId);
  const isChoiceScene = currentSceneId === QUIZ_SCENE_ID;
  const isQuizScene = currentSceneId === QUIZ_SCENE_ID;
  const isLastScene = currentSceneId === LAST_SCENE_ID;
  const isBotObj1Scene = currentSceneId === "S079" || currentSceneId === "S080" || currentSceneId === "S081";
  const isBotLearningScene = currentSceneId === "S079";
  const isBotWorriedScene = ["S082", "S083", "S084", "S085"].includes(currentSceneId);
  const isBotFlickerScene = currentSceneId === "S085";
  const isCatBadgeHeldScene = ["S080", "S081", "S082", "S083"].includes(currentSceneId);
  const isDogBadgeHeldScene = ["S084", "S085", "S086"].includes(currentSceneId);
  const isCatScanScene = currentSceneId === "S080";
  const isDogScanScene = currentSceneId === "S084";

  const botSceneSrc = isBotObj1Scene
    ? shelterBotObj1Src
    : isBotWorriedScene
      ? shelterBotWorriedSrc
      : shelterBotBreakdownSrc;

  const namiSceneSrc = useMemo(() => {
    if (currentSceneId === "S079") return namiIdle1Src;
    if (currentSceneId === "S080") return namiHelpSmileSrc;
    if (["S081", "S082", "S083", "S084"].includes(currentSceneId)) return namiHelpSrc;
    if (["S085", "S086"].includes(currentSceneId)) return namiHelp2Src;
    return namiSadSrc;
  }, [currentSceneId]);

  const botPortraitSrc = useMemo(() => {
    if (isBotObj1Scene) return shelterBotObj1PortraitSrc;
    if (isBotWorriedScene) return shelterBotWorriedPortraitSrc;
    return shelterBotBreakdownPortraitSrc;
  }, [isBotObj1Scene, isBotWorriedScene]);

  const namiPortraitSrc = useMemo(() => {
    if (currentSceneId === "S079") return namiIdle1PortraitSrc;
    if (currentSceneId === "S080") return namiHelpSmilePortraitSrc;
    if (["S081", "S082", "S083", "S084"].includes(currentSceneId)) return namiHelpPortraitSrc;
    if (["S085", "S086"].includes(currentSceneId)) return namiHelp2PortraitSrc;
    return namiSadPortraitSrc;
  }, [currentSceneId]);

  const namiSceneClassName = useMemo(() => {
    if (currentSceneId === "S079") return "pet-discovery-nami-image is-idle1";
    if (currentSceneId === "S080") return "pet-discovery-nami-image is-help-smile";
    if (["S081", "S082", "S083", "S084"].includes(currentSceneId)) return "pet-discovery-nami-image is-help";
    if (["S085", "S086"].includes(currentSceneId)) return "pet-discovery-nami-image is-help2";
    return "pet-discovery-nami-image is-sad";
  }, [currentSceneId]);

  const narrator = useMemo(() => (scene.speaker ? scene.speaker : "아이"), [scene.speaker]);
  const speakerPortrait = useMemo(() => {
    if (scene.speaker === "아이") return aiIdlePortraitSrc;
    if (scene.speaker === "나미" || scene.speaker === null) return namiPortraitSrc;
    if (scene.speaker === "플레이어") return playerAssets.idlePortrait;
    if (scene.speaker === "유치원 AI") return botPortraitSrc;
    return undefined;
  }, [botPortraitSrc, namiPortraitSrc, playerAssets.idlePortrait, scene.speaker]);
  const isBotBreakdownDialogue = speakerPortrait === shelterBotBreakdownPortraitSrc;
  const isBotObj1Dialogue = speakerPortrait === shelterBotObj1PortraitSrc;
  const isBotWorriedDialogue = speakerPortrait === shelterBotWorriedPortraitSrc;
  const isNamiDialogue =
    speakerPortrait === namiIdle1PortraitSrc ||
    speakerPortrait === namiSadPortraitSrc ||
    speakerPortrait === namiHelpPortraitSrc ||
    speakerPortrait === namiHelp2PortraitSrc;
  const isAiDialogue = speakerPortrait === aiIdlePortraitSrc;
  const isPlayerDialogue = speakerPortrait === playerAssets.idlePortrait;
  const speakerPortraitClassName = isBotBreakdownDialogue
    ? "pet-dialogue-bot-breakdown-portrait"
    : isBotObj1Dialogue
      ? "pet-dialogue-bot-obj1-portrait"
      : isBotWorriedDialogue
        ? "pet-dialogue-bot-worried-portrait"
        : isNamiDialogue
          ? "pet-intro-nami-dialogue-portrait"
          : isAiDialogue
            ? "pet-intro-ai-dialogue-portrait"
            : isPlayerDialogue
              ? ["pet-intro-player-dialogue-portrait", getPlayerCharacterPortraitClassName(user?.selectedCharacter?.characterId)].filter(Boolean).join(" ")
              : undefined;
  const speakerPortraitBottomOffset =
    isBotBreakdownDialogue || isBotObj1Dialogue || isBotWorriedDialogue
      ? "-110px"
      : isNamiDialogue
        ? "-105px"
        : isAiDialogue
          ? "-80px"
          : isPlayerDialogue
            ? "-150px"
            : undefined;

  useEffect(() => {
    if (isBotLearningScene) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsBotLearningFadeout(false);
      return;
    }

    setIsBotLearningFadeout(true);
    const fadeoutTimer = window.setTimeout(() => {
      setIsBotLearningFadeout(false);
    }, 520);

    return () => {
      window.clearTimeout(fadeoutTimer);
    };
  }, [isBotLearningScene]);

  useEffect(() => {
    if (currentSceneId === "S079") {
      playSFX("robot_repair", false, 0.36);
    } else if (currentSceneId === "S080" || currentSceneId === "S084") {
      playSFX("robot", false, 1.0);
    } else if (currentSceneId === "S085") {
      playSFX("robot_blink", false, 1.0);
    } else if (currentSceneId === "S086") {
      playSFX("disappointing", false, 0.4);
    }
  }, [currentSceneId, playSFX]);

  const handleSelectChoice = (choice: Choice) => {
    if (choice === 2) {
      playSFX("twinkle", false, 0.8);
    } else {
      playSFX("pop_wrong");
    }
    setCurrentSceneId(CHOICE_START[choice]);
  };

  const handleAdvance = () => {
    if (currentSceneId === LAST_SCENE_ID) {
      if (onComplete) {
        onComplete();
      } else {
        navigate("/story/pet/train2");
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

  useAdvanceOnSpace({
    enabled: !isQuizScene,
    onAdvance: handleAdvance,
  });

  return (
    <PetStoryRouteGuard requireDatasets requireRoundOneOutcome>
      <main className="story-page">
      <StoryMiniGameShell>
        <StoryHomeButton />
        <StorySkipButton
            getDestination={() =>
              resolveStorySkipDestination('PET', completeLearningScenario)
            }
            label="우체국으로 건너뛰기"
          />
          <section className={`story-scene-frame dialogue pet-discovery-scene pet-train-round1-scene${isQuizScene ? " pet-discovery-quiz-scene" : ""}`}>
            <PetFixedStage>
              <div className={`story-scene-background pet-intro-background${isQuizScene ? " pet-discovery-quiz-background" : ""}`} aria-hidden="true">
                <img className="pet-intro-background-image" src={shelterBackground} alt="" />
                {isQuizScene ? (
                  <div className="pet-discovery-quiz-visual" />
                ) : (
                  <>
                    <div className="pet-intro-actor actor-player train-round1-player" aria-label="플레이어 위치">
                      <img src={playerAssets.idlePortrait} alt="플레이어" />
                    </div>
                    <div className="pet-intro-actor actor-ai train-round1-ai" aria-label="아이 위치">
                      <img src={aiIdleSrc} alt="아이" />
                    </div>
                    <div className="pet-intro-actor actor-nami train-round1-nami pet-discovery-nami-s066-position nami-actor-wrapper" aria-label="나미 위치">
                      <img src={namiSceneSrc} alt="나미" className={namiSceneClassName} />
                    </div>
                    <div
                      className={`pet-intro-actor train-round1-pet-badge-size train-round1-cat-badge pet-scan-target${isCatBadgeHeldScene ? "" : " is-cat-lowered"}${isCatScanScene ? " is-scan-active" : ""}`}
                      aria-hidden="true"
                    >
                      <img src={namiCatSrc} alt="" />
                    </div>
                    <div
                      className={`pet-intro-actor train-round1-pet-badge-size train-round1-dog-badge pet-scan-target${isDogBadgeHeldScene ? "" : " is-dog-lowered"}${isDogScanScene ? " is-scan-active" : ""}`}
                      aria-hidden="true"
                    >
                      <img src={namiDogSrc} alt="" />
                    </div>
                    <div
                      className={`pet-intro-actor actor-bot train-round1-bot pet-discovery-robot-container${isBotLearningScene ? " is-learning" : ""}${isBotLearningFadeout ? " is-learning-fadeout" : ""}`}
                      aria-label="유치원 AI 위치"
                    >
                      <span className="data-particles data-particles-layer-b" aria-hidden="true" />
                      <span className="data-particles data-particles-layer-c" aria-hidden="true" />
                      <span className="data-particles" aria-hidden="true" />
                      <img
                        src={botSceneSrc}
                        alt="유치원 AI"
                        className={`pet-discovery-bot-sprite actor-robot${isBotWorriedScene ? " is-worried-size" : ""}${isBotFlickerScene ? " is-worried-flicker" : ""}`}
                      />
                    </div>
                  </>
                )}
              </div>
              {isQuizScene ? (
                <div className="pet-discovery-quiz-stage-ui">
                  <div className="pet-discovery-quiz-guide" aria-live="polite">
                    <div className="pet-discovery-quiz-guide-portrait" aria-hidden="true">
                      <img src={aiIdleSrc} alt="" />
                    </div>
                    <aside className="pet-discovery-quiz-bubble">
                      <p className="pet-discovery-quiz-bubble-text">{scene.subtitle}</p>
                    </aside>
                  </div>
                  <div className="pet-discovery-quiz-layer">
                    <PetDiscoveryChoicePanel onSelect={handleSelectChoice} />
                  </div>
                </div>
              ) : null}
            </PetFixedStage>

            <div className="story-scene-content">
              {isQuizScene ? null : (
                <PetDiscoverySceneRenderer
                  scene={scene}
                  characterName={narrator}
                  characterImageSrc={speakerPortrait}
                  portraitClassName={speakerPortraitClassName}
                  portraitBottomOffset={speakerPortraitBottomOffset}
                  canAdvance={!isChoiceScene}
                  onAdvance={handleAdvance}
                  advanceDisabled={isChoiceScene}
                  advanceLabel={isLastScene ? "계속" : "다음"}
                />
              )}

            </div>
          </section>
        </StoryMiniGameShell>
      </main>
    </PetStoryRouteGuard>
  );
}
