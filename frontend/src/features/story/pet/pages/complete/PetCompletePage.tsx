import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { completeLearningScenario, fetchLearningScenarioProgress } from "@/api/learningScenarios";
import shelterBackground from "@/assets/images/story/pet/animal_shelter_background.webp";
import StoryMiniGameShell from "@/features/story/shared/components/StoryMiniGameShell";
import StoryDialoguePanel from "@/features/story/shared/components/StoryDialoguePanel";
import StorySkipButton from "@/features/story/shared/components/StorySkipButton";
import StoryHomeButton from "@/features/story/shared/components/StoryHomeButton";
import {
  StoryCharacterDialogueLeft,
  StoryCharacterDialogueRight,
} from "@/features/story/shared/components/StoryCharacterDialogue";
import aiIdleSrc from "@/assets/sprites/characters/ai/ai-idle-1.webp";
import aiIdlePortraitSrc from "@/assets/sprites/characters/portraits/ai-idle-1.webp";
import namiSadSrc from "@/assets/sprites/characters/nami/nami-sad.webp";
import namiHelpSmileSrc from "@/assets/sprites/characters/nami/nami-help-smile.webp";
import namiHelpSrc from "@/assets/sprites/characters/nami/nami-help.webp";
import namiIdleSrc from "@/assets/sprites/characters/nami/nami-idle.webp";
import namiTalkSrc from "@/assets/sprites/characters/nami/nami_talk.webp";
import namiSadPortraitSrc from "@/assets/sprites/characters/portraits/nami-sad.webp";
import namiCatSrc from "@/assets/sprites/characters/nami/namis-cat.webp";
import namiCat2Src from "@/assets/sprites/characters/nami/namis-cat2.webp";
import namiDogSrc from "@/assets/sprites/characters/nami/namis-dog.webp";
import shelterBotSmilePortraitSrc from "@/assets/sprites/characters/portraits/animal_shelter_bot_smile_portrait.webp";
import namiIdlePortraitSrc from "@/assets/sprites/characters/portraits/nami-idle-portrait.webp";
import shelterBotBreakdownPortraitSrc from "@/assets/sprites/characters/portraits/animal_shelter_bot_pixel_break_down.webp";
import shelterBotObj1Src from "@/assets/sprites/characters/bot/pet/animal_shelter_bot_pixel_obj1.webp";
import shelterBotObj2Src from "@/assets/sprites/characters/bot/pet/animal_shelter_bot_pixel_obj2.webp";
import shelterBotObj3Src from "@/assets/sprites/characters/bot/pet/animal_shelter_bot_pixel_obj3.webp";
import PetFixedStage from "@/features/story/pet/components/PetFixedStage";
import useAdvanceOnSpace from "@/features/story/shared/hooks/useAdvanceOnSpace";
import { resolveStoryCompletionDestination } from "@/features/story/utils/storyCompletionDestination";
import { resolveStorySkipDestination } from "@/features/story/utils/storySkipNavigation";
import {
  getPlayerCharacterAssets,
  getPlayerCharacterPortraitClassName,
} from "@/features/story/utils/playerCharacterAssets";
import { useSFX } from "@/features/story/shared/hooks/useSFX";
import { useAuth } from "@/hooks/useAuth";
import {
  PET_TRAIN2_COMPLETE_SCENES,
  SCENE_ORDER,
  type SceneId,
} from "./complete.script";

import "@/features/story/shared/story.css";
import "@/features/story/pet/story-pet.css";

const KINDERGARTEN_AI_SPEAKER = "유치원 AI";

export const PET_COMPLETE_QUIZ_SCENE_ID: SceneId = "S123B";
const PET_COMPLETE_QUIZ_TOP_COPY = "그럼 오늘 배운 걸 확인해볼까?";
const PET_COMPLETE_QUIZ_QUESTION = "AI가 검은 강아지를\n고양이라고 한 까닭은?";
const PET_COMPLETE_QUIZ_ANSWER = "학습한 사진이 색깔에\n치우쳐 있었기 때문!";

export type PetCompleteQuizStep = "intro" | "question" | "answer";

// eslint-disable-next-line react-refresh/only-export-components
export function getNextPetCompleteQuizStep(step: PetCompleteQuizStep): PetCompleteQuizStep | null {
  if (step === "intro") return "question";
  if (step === "question") return "answer";
  return null;
}

type PetCompletePageProps = {
  onComplete?: () => void;
  initialSceneId?: SceneId;
};

export default function PetCompletePage({ onComplete, initialSceneId }: PetCompletePageProps) {
  const navigate = useNavigate();
  const { user, refreshSession } = useAuth();
  const { playSFX } = useSFX();
  const [index, setIndex] = useState(() => {
    if (!initialSceneId) return 0;
    const initialIndex = SCENE_ORDER.indexOf(initialSceneId);
    return initialIndex >= 0 ? initialIndex : 0;
  });
  const [botFrameIndex, setBotFrameIndex] = useState(0);
  const [quizStep, setQuizStep] = useState<PetCompleteQuizStep>("intro");
  const [nextStoryReplayDestination, setNextStoryReplayDestination] =
    useState<string | null>(null);
  const sceneId = SCENE_ORDER[index] as SceneId;
  const scene = PET_TRAIN2_COMPLETE_SCENES[sceneId];
  const selectedCharacterId = user?.selectedCharacter?.characterId;
  const playerAssets = getPlayerCharacterAssets(selectedCharacterId);
  const playerQuizPortraitClassName = [
    "pet-complete-quiz-portrait",
    selectedCharacterId === 1 ? "is-player1-quiz-portrait" : null,
    selectedCharacterId === 2 ? "is-player2-quiz-portrait" : null,
  ]
    .filter(Boolean)
    .join(" ");
  const quizSceneClassName = [
    "pet-complete-quiz-scene",
    selectedCharacterId === 2 ? "is-player2-quiz-scene" : null,
  ]
    .filter(Boolean)
    .join(" ");
  const isLastScene = index === SCENE_ORDER.length - 1;
  const isQuizScene = sceneId === PET_COMPLETE_QUIZ_SCENE_ID;
  const isBotLearningScene = sceneId === "S107";
  const isBotLoopScene = ["S116", "S117", "S118", "S119", "S120"].includes(sceneId);
  const isBotObj3Scene = ["S121", "S122", "S123", "S123A", "S123B", "S126"].includes(sceneId);
  const isDogBadgeHeldScene = ["S110", "S111"].includes(sceneId);
  const isCatBadgeHeldScene = ["S112", "S113"].includes(sceneId);
  const isCat2BadgeHeldScene = ["S114", "S115", "S116"].includes(sceneId);
  const isDogScanScene = sceneId === "S110";
  const isCatScanScene = sceneId === "S112";
  const isCat2ScanScene = sceneId === "S114";
  const isMoodupScene = ["S110", "S111", "S112", "S113", "S114", "S115", "S116"].includes(sceneId);
  const isNamiFlippedScene = ["S117", "S118", "S119", "S120", "S121", "S122", "S123", "S123A", "S123B", "S126"].includes(sceneId);
  const isNamiNormalizedScene = ["S117", "S118", "S119", "S120", "S122", "S123", "S123A", "S123B", "S126"].includes(sceneId);
  const isNamiS123ToS123AScene = ["S123", "S123A"].includes(sceneId);
  const namiSceneSrc = useMemo(() => {
    if (sceneId === "S110") return namiHelpSrc;
    if (sceneId === "S116") return namiHelpSmileSrc;
    if (["S117", "S118", "S119"].includes(sceneId)) return namiIdleSrc;
    if (sceneId === "S120" || sceneId === "S122") return namiIdleSrc;
    if (sceneId === "S123" || sceneId === "S123A" || sceneId === "S123B" || sceneId === "S126") return namiTalkSrc;
    if (isMoodupScene) return namiHelpSmileSrc;
    return namiSadSrc;
  }, [isMoodupScene, sceneId]);

  const narrator = useMemo(() => (scene.speaker ? scene.speaker : "아이"), [scene.speaker]);
  const speakerPortrait = useMemo(() => {
    if (scene.speaker === "아이") return aiIdlePortraitSrc;
    if (scene.speaker === "나미") {
      if (["S116", "S120"].includes(sceneId)) return namiIdlePortraitSrc;
      return namiSadPortraitSrc;
    }
    if (scene.speaker === "플레이어") return playerAssets.idlePortrait;
    if (scene.speaker === KINDERGARTEN_AI_SPEAKER) {
      if (["S107", "S109", "S111", "S113", "S115"].includes(sceneId)) return shelterBotSmilePortraitSrc;
      return shelterBotBreakdownPortraitSrc;
    }
    return undefined;
  }, [playerAssets.idlePortrait, scene.speaker, sceneId]);
  const isBotBreakdownDialogue = speakerPortrait === shelterBotBreakdownPortraitSrc;
  const isBotSmileDialogue = speakerPortrait === shelterBotSmilePortraitSrc;
  const isNamiDialogue = speakerPortrait === namiSadPortraitSrc || speakerPortrait === namiIdlePortraitSrc;
  const isAiDialogue = speakerPortrait === aiIdlePortraitSrc;
  const isPlayerDialogue = speakerPortrait === playerAssets.idlePortrait;
  const speakerPortraitClassName = isBotBreakdownDialogue
    ? "pet-dialogue-bot-breakdown-portrait"
    : isBotSmileDialogue
      ? "pet-dialogue-bot-smile-portrait"
      : isNamiDialogue
        ? "pet-intro-nami-dialogue-portrait"
        : isAiDialogue
        ? "pet-intro-ai-dialogue-portrait"
        : isPlayerDialogue
          ? ["pet-intro-player-dialogue-portrait", getPlayerCharacterPortraitClassName(selectedCharacterId)].filter(Boolean).join(" ")
          : undefined;
  const speakerPortraitBottomOffset = isBotBreakdownDialogue || isBotSmileDialogue ? "-110px" : isNamiDialogue ? "-105px" : isAiDialogue ? "-80px" : isPlayerDialogue ? "-150px" : undefined;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQuizStep(isQuizScene ? "intro" : "intro");
  }, [isQuizScene, sceneId]);

  useEffect(() => {
    if (sceneId === "S107") {
      playSFX("robot_repair", false, 0.36);
    }
  }, [sceneId, playSFX]);

  useEffect(() => {
    if (sceneId === "S110" || sceneId === "S112" || sceneId === "S114") {
      playSFX("robot", false, 1.0);
    }
  }, [sceneId, playSFX]);

  useEffect(() => {
    if (!isBotLoopScene) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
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

  const navigatePetCompletionDestination = (destination: string) => {
    if (destination === "/mnist" || destination.startsWith("/story/mnist")) {
      // Ensure browser-back from MNIST lands on PET intro instead of PET train2.
      navigate("/story/pet/intro", { replace: true });
      navigate(destination);
      return;
    }

    navigate(destination, { replace: true });
  };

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

    const { destination, nextScenarioAlreadyCompleted } = await resolveStoryCompletionDestination(
      "authenticated",
      "PET",
      completeLearningScenario,
      fetchLearningScenarioProgress,
    );

    if (nextScenarioAlreadyCompleted) {
      setNextStoryReplayDestination(destination);
      return;
    }

    navigatePetCompletionDestination(destination);
  };

  const goNext = () => {
    if (!isLastScene) {
      setIndex((prev) => prev + 1);
      return;
    }

    void finishPetStory();
  };

  const handleQuizAdvance = () => {
    const nextStep = getNextPetCompleteQuizStep(quizStep);
    if (nextStep) {
      setQuizStep(nextStep);
      return;
    }
    goNext();
  };

  useAdvanceOnSpace({
    onAdvance: () => {
      if (isQuizScene) {
        handleQuizAdvance();
        return;
      }
      goNext();
    },
  });

  return (
    <main className="story-page">
      <StoryMiniGameShell>
        <StoryHomeButton />
        <StorySkipButton
          getDestination={() =>
            resolveStorySkipDestination('PET', completeLearningScenario)
          }
          label="우체국으로 건너뛰기"
        />
        <section className="story-scene-frame dialogue pet-train2-complete-scene">
          <PetFixedStage>
            <div className="story-scene-background pet-intro-background" aria-hidden="true">
              <img className="pet-intro-background-image" src={shelterBackground} alt="" />
              {isQuizScene ? <div className="pet-complete-quiz-dim" /> : null}
              {isQuizScene ? null : (
                <>
                  <div className="pet-intro-actor actor-player pet-train2-complete-player" aria-label="플레이어 위치">
                    <img src={playerAssets.idlePortrait} alt="플레이어" />
                  </div>
                  <div className="pet-intro-actor actor-ai pet-train2-complete-ai" aria-label="아이 위치">
                    <img src={aiIdleSrc} alt="아이" />
                  </div>
                  <div className="pet-intro-actor actor-nami train-round1-nami pet-discovery-nami-s066-position nami-actor-wrapper" aria-label="나미 위치">
                    <img
                      src={namiSceneSrc}
                      alt="나미"
                      className={`pet-discovery-nami-image is-sad${isNamiNormalizedScene ? " is-complete-s120-idle-normalized" : ""}${isNamiS123ToS123AScene ? " is-complete-s123plus-normalized" : ""}`}
                      style={isNamiFlippedScene && !isNamiNormalizedScene ? { transform: "scaleX(-1)" } : undefined}
                    />
                  </div>
                  <div
                    className={`pet-intro-actor train-round1-pet-badge-size train-round1-cat-badge pet-scan-target${isCatBadgeHeldScene ? "" : " is-cat-lowered"}${isCatScanScene ? " is-scan-active" : ""}`}
                    aria-hidden="true"
                  >
                    <img src={namiCatSrc} alt="" />
                  </div>
                  <div
                    className={`pet-intro-actor train-round1-pet-badge-size train-round1-cat2-badge pet-scan-target${isCat2BadgeHeldScene ? "" : " is-cat-lowered"}${isCat2ScanScene ? " is-scan-active" : ""}`}
                    aria-hidden="true"
                  >
                    <img src={namiCat2Src} alt="" />
                  </div>
                  <div
                    className={`pet-intro-actor train-round1-pet-badge-size train-round1-dog-badge pet-scan-target${isDogBadgeHeldScene ? "" : " is-dog-lowered"}${isDogScanScene ? " is-scan-active" : ""}`}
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
                </>
              )}
            </div>
          </PetFixedStage>

          <div className="story-scene-content">
            {isQuizScene ? (
              <div className={quizSceneClassName} onClick={handleQuizAdvance}>
                <div className="pet-complete-quiz-top-copy">
                  <p className="story-dialogue-text">{PET_COMPLETE_QUIZ_TOP_COPY}</p>
                </div>

                {(quizStep === "question" || quizStep === "answer") ? (
                  <div className="pet-complete-quiz-bubble pet-complete-quiz-bubble-left">
                    <div className="pet-complete-quiz-portrait pet-complete-quiz-ai-portrait" aria-hidden="true">
                      <img src={aiIdleSrc} alt="" />
                    </div>
                    <div className="pet-complete-quiz-bubble-body">
                      <p className="story-dialogue-text">{PET_COMPLETE_QUIZ_QUESTION}</p>
                    </div>
                  </div>
                ) : null}

                {quizStep === "answer" ? (
                  <div className="pet-complete-quiz-bubble pet-complete-quiz-bubble-right">
                    <div className="pet-complete-quiz-bubble-body">
                      <p className="story-dialogue-text">{PET_COMPLETE_QUIZ_ANSWER}</p>
                    </div>
                    <div className={playerQuizPortraitClassName} aria-hidden="true">
                      <img src={playerAssets.idlePortrait} alt="" />
                    </div>
                  </div>
                ) : null}
              </div>
            ) : scene.speaker === null ? (
              <StoryDialoguePanel
                canAdvance
                onAdvance={goNext}
                advanceDisabled={false}
                advanceLabel={isLastScene ? "완료" : "다음"}
              >
                <p className="story-dialogue-text">{scene.subtitle}</p>
              </StoryDialoguePanel>
            ) : scene.speaker === "플레이어" ? (
              <StoryCharacterDialogueRight
                characterName={narrator}
                characterImageSrc={speakerPortrait}
                portraitClassName={speakerPortraitClassName}
                portraitBottomOffset={speakerPortraitBottomOffset}
                canAdvance
                onAdvance={goNext}
                advanceDisabled={false}
                advanceLabel={isLastScene ? "완료" : "다음"}
              >
                <p className="story-dialogue-text">{scene.subtitle}</p>
              </StoryCharacterDialogueRight>
            ) : (
              <StoryCharacterDialogueLeft
                characterName={narrator}
                characterImageSrc={speakerPortrait}
                portraitClassName={speakerPortraitClassName}
                portraitBottomOffset={speakerPortraitBottomOffset}
                canAdvance
                onAdvance={goNext}
                advanceDisabled={false}
                advanceLabel={isLastScene ? "완료" : "다음"}
              >
                <p className="story-dialogue-text">{scene.subtitle}</p>
              </StoryCharacterDialogueLeft>
            )}
          </div>
        </section>
      </StoryMiniGameShell>
      {nextStoryReplayDestination && (
        <div
          className="story-replay-next-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="다음 스토리 이동 선택"
        >
          <div className="story-replay-next-dialog">
            <p className="story-replay-next-message">
              다음 스토리는 완료했던 경험이 있습니다.
              <br />
              어디로 이어갈까요?
            </p>
            <div className="story-replay-next-actions">
              <button
                type="button"
                className="story-replay-next-home"
                onClick={() => {
                  setNextStoryReplayDestination(null);
                  navigate("/home", { replace: true });
                }}
              >
                홈으로 가기
              </button>
              <button
                type="button"
                className="story-replay-next-continue"
                onClick={() => {
                  const target = nextStoryReplayDestination;
                  setNextStoryReplayDestination(null);
                  navigatePetCompletionDestination(target);
                }}
              >
                다음 스토리 진행하기
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}


