/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { completeLearningScenario } from "@/api/learningScenarios";
import shelterBackground from "@/assets/images/story/pet/animal_shelter_background.webp";
import StoryMiniGameShell from "@/features/story/shared/components/StoryMiniGameShell";
import StoryDialoguePanel from "@/features/story/shared/components/StoryDialoguePanel";
import StorySkipButton from "@/features/story/shared/components/StorySkipButton";
import StoryHomeButton from "@/features/story/shared/components/StoryHomeButton";
import { StoryCharacterDialogueLeft, StoryCharacterDialogueRight } from "@/features/story/shared/components/StoryCharacterDialogue";
import aiIdleSrc from "@/assets/sprites/characters/ai/ai-idle-1.webp";
import aiIdlePortraitSrc from "@/assets/sprites/characters/portraits/ai-idle-1.webp";
import namiDifficultySrc from "@/assets/sprites/characters/nami/nami-difficulty-left.webp";
import namiDifficultyWorriedSrc from "@/assets/sprites/characters/nami/nami-difficulty.webp";
import namiWalk1Src from "@/assets/sprites/characters/nami/difficulty-walk/difficulty-walk-1.webp";
import namiWalk2Src from "@/assets/sprites/characters/nami/difficulty-walk/difficulty-walk-2.webp";
import namiDifficultyPortraitSrc from "@/assets/sprites/characters/portraits/nami-difficulty-portrait.webp";
import shelterBotSrc from "@/assets/sprites/characters/bot/pet/animal_shelter_bot_pixel_break_down.webp";
import {
  ensureStoryPetSession,
  shouldRedirectToLogin,
} from "@/features/story/pet/services/petStoryBridge";
import {
  usePetStorySession,
  usePetStorySessionDispatch,
} from "@/features/story/pet/state/petStorySessionStore";
import PetFixedStage from "@/features/story/pet/components/PetFixedStage";
import useAdvanceOnSpace from "@/features/story/shared/hooks/useAdvanceOnSpace";
import { resolveStorySkipDestination } from "@/features/story/utils/storySkipNavigation";
import {
  getPlayerCharacterAssets,
  getPlayerCharacterPortraitClassName,
} from "@/features/story/utils/playerCharacterAssets";
import { useSFX } from "@/features/story/shared/hooks/useSFX";
import { useAuth } from "@/hooks/useAuth";

import "@/features/story/shared/story.css";
import "@/features/story/pet/story-pet.css";

import { INTRO_SCENES } from "./intro.script";
import PetTrainReadyPage from "./PetTrainReadyPage";

const S066_WALK_STEP_PX = 18;
const S066_WALK_TICK_MS = 150;
const PET_INTRO_STAGE_WIDTH = 1280;
const S066_NAMI_START_OFFSET_X = 150;
const S066_NAMI_EXTRA_OFFSET_X = 10;

function resolveStageXCoordinate(rawValue: string, stageWidth: number) {
  const value = Number.parseFloat(rawValue);
  if (!Number.isFinite(value)) return null;
  return rawValue.endsWith("%") ? (stageWidth * value) / 100 : value;
}

export default function PetIntroPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const storySession = usePetStorySession();
  const dispatch = usePetStorySessionDispatch();
  const [index, setIndex] = useState(0);
  const [isNamiWorried, setIsNamiWorried] = useState(false);
  const [isNamiFrameAlt, setIsNamiFrameAlt] = useState(false);
  const [isNamiFlipped, setIsNamiFlipped] = useState(false);
  const [isS066Walking, setIsS066Walking] = useState(false);
  const [s066WalkStep, setS066WalkStep] = useState(0);
  const [s066TotalSteps, setS066TotalSteps] = useState(0);
  const [s066WalkDeltaX, setS066WalkDeltaX] = useState(0);
  const [s066WalkFrameAlt, setS066WalkFrameAlt] = useState(false);
  const [isTrainReadyPhase, setIsTrainReadyPhase] = useState(false);
  const s066WalkTriggered = useRef(false);
  const scene = INTRO_SCENES[index];
  const playerAssets = getPlayerCharacterAssets(user?.selectedCharacter?.characterId);
  const isLast = index === INTRO_SCENES.length - 1;
  const isS066 = scene.id === "S066";
  const sceneBackgroundRef = useRef<HTMLDivElement | null>(null);
  const namiActorRef = useRef<HTMLDivElement | null>(null);
  const walkFrames = useMemo(() => [namiWalk1Src, namiWalk2Src], []);
  const namiActorSrc = isNamiWorried
    ? (isNamiFrameAlt ? namiDifficultyWorriedSrc : namiDifficultySrc)
    : isS066Walking
      ? (s066WalkFrameAlt ? walkFrames[1] : walkFrames[0])
      : namiDifficultySrc;
  const narrator = useMemo(() => (scene.speaker ? scene.speaker : "나미"), [scene.speaker]);
  const speakerPortrait = useMemo(() => {
    if (scene.speaker === "아이") return aiIdlePortraitSrc;
    if (scene.speaker === "나미" || scene.speaker === null) return namiDifficultyPortraitSrc;
    if (scene.speaker === "플레이어") return playerAssets.idlePortrait;
    return undefined;
  }, [playerAssets.idlePortrait, scene.speaker]);
  const isNamiDialogue = speakerPortrait === namiDifficultyPortraitSrc;
  const isAiDialogue = speakerPortrait === aiIdlePortraitSrc;
  const isPlayerDialogue = speakerPortrait === playerAssets.idlePortrait;
  const speakerPortraitClassName = isNamiDialogue
    ? "pet-intro-nami-dialogue-portrait"
    : isAiDialogue
      ? "pet-intro-ai-dialogue-portrait"
      : isPlayerDialogue
        ? ["pet-intro-player-dialogue-portrait", getPlayerCharacterPortraitClassName(user?.selectedCharacter?.characterId)].filter(Boolean).join(" ")
        : undefined;
  const speakerPortraitBottomOffset = isNamiDialogue ? "-105px" : isAiDialogue ? "-80px" : isPlayerDialogue ? "-150px" : "24px";

  useEffect(() => {
    if (isTrainReadyPhase) return;
    let cancelled = false;
    dispatch({ type: "clear" });
    dispatch({ type: "set-initializing", value: true });

    void ensureStoryPetSession()
      .then((bootstrap) => {
        if (cancelled) return;

        dispatch({
          type: "bootstrap",
          payload: {
            ...bootstrap,
            currentStep: "intro",
            round1Labels: new Array(bootstrap.biasedData.length).fill(null),
            round2Labels: new Array(bootstrap.diverseData.length).fill(null),
          },
        });
      })
      .catch((error) => {
        if (cancelled) return;

        if (shouldRedirectToLogin(error)) {
          navigate("/login", { replace: true, state: { from: { pathname: "/story/pet/intro" } } });
          return;
        }

        dispatch({
          type: "set-error",
          message: error instanceof Error ? error.message : "pet 스토리를 준비하지 못했어요.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [dispatch, isTrainReadyPhase, navigate]);

  const { playSFX } = useSFX();

  useEffect(() => {
    let frameTimer: NodeJS.Timeout | null = null;
    let stopTimer: NodeJS.Timeout | null = null;

    if (scene.id !== "S061") {
      setIsNamiWorried(false);
      setIsNamiFrameAlt(false);
      setIsNamiFlipped(false);
      return;
    }

    setIsNamiWorried(true);

    let stopped = false;

    const scheduleRandomToggle = () => {
      if (stopped) return;
      const randomDelay = 250 + Math.floor(Math.random() * 621);
      frameTimer = setTimeout(() => {
        if (stopped) return;
        setIsNamiFrameAlt((prev) => !prev);
        if (Math.random() < 0.3) {
          setIsNamiFlipped((prev) => !prev);
          playSFX("sweat", false, 0.3);
        }
        scheduleRandomToggle();
      }, randomDelay);
    };

    scheduleRandomToggle();

    stopTimer = setTimeout(() => {
      stopped = true;
      if (frameTimer) clearTimeout(frameTimer);
      setIsNamiWorried(false);
      setIsNamiFrameAlt(false);
      setIsNamiFlipped(false);
    }, 5000);

    return () => {
      stopped = true;
      if (frameTimer) {
        clearTimeout(frameTimer);
      }
      if (stopTimer) {
        clearTimeout(stopTimer);
      }
    };
  }, [scene.id, playSFX]);

  useEffect(() => {
    if (!isS066Walking) {
      setS066WalkFrameAlt(false);
      return;
    }

    const frameTimer = window.setInterval(() => {
      setS066WalkFrameAlt((prev) => !prev);
    }, S066_WALK_TICK_MS);

    return () => {
      window.clearInterval(frameTimer);
    };
  }, [isS066Walking]);

  const startS066WalkAndAdvance = () => {
    if (s066WalkTriggered.current) return;
    s066WalkTriggered.current = true;

    // S061 걱정 애니메이션 타이머 레이스컨디션 대비 방어적 초기화.
    // 정상이라면 이미 false이므로 아무 효과 없음.
    setIsNamiWorried(false);
    setIsNamiFlipped(false);
    setIsNamiFrameAlt(false);

    if (!sceneBackgroundRef.current || !namiActorRef.current) {
      setIsTrainReadyPhase(true);
      return;
    }

    const rootStyle = window.getComputedStyle(document.documentElement);
    const namiHelpPosXRaw = rootStyle.getPropertyValue("--nami-help-pos-x").trim();
    const targetLeft = resolveStageXCoordinate(namiHelpPosXRaw, PET_INTRO_STAGE_WIDTH);
    if (targetLeft === null) {
      setIsTrainReadyPhase(true);
      return;
    }

    const startLeft = Math.max(0, targetLeft - S066_NAMI_START_OFFSET_X);
    const deltaX = Math.max(0, targetLeft - startLeft + S066_NAMI_EXTRA_OFFSET_X);
    const totalSteps = Math.max(4, Math.ceil(deltaX / S066_WALK_STEP_PX));
    let step = 0;

    setS066WalkDeltaX(deltaX);
    setS066WalkStep(0);
    setS066TotalSteps(totalSteps);
    setS066WalkFrameAlt(false);
    setIsS066Walking(true);
    playSFX("footstep", false, 0.7);

    const timer = window.setInterval(() => {
      step += 1;
      setS066WalkStep(step);
      if (step < totalSteps) {
        playSFX("footstep", false, 0.7);
      }
      if (step >= totalSteps) {
        window.clearInterval(timer);
        setIsS066Walking(false);
        setIsTrainReadyPhase(true);
      }
    }, S066_WALK_TICK_MS);
  };

  const goNext = () => {
    playSFX("click", false, 0.5);
    if (isLast) {
      if (isS066) {
        startS066WalkAndAdvance();
        return;
      }
      setIsTrainReadyPhase(true);
      return;
    }
    setIndex((prev) => prev + 1);
  };

  useAdvanceOnSpace({ onAdvance: goNext });

  const s066TranslateX = s066TotalSteps > 0
    ? (s066WalkDeltaX * s066WalkStep) / s066TotalSteps
    : 0;

  if (isTrainReadyPhase) {
    return (
      <PetTrainReadyPage
        onComplete={() => {
          navigate("/story/pet/train1");
        }}
      />
    );
  }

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
        <section className="story-scene-frame dialogue pet-intro-scene">
          <PetFixedStage>
            <div
              ref={sceneBackgroundRef}
              className="story-scene-background pet-intro-background"
              aria-hidden="true"
            >
              <img
                className="pet-intro-background-image"
                src={shelterBackground}
                alt=""
              />
              <div className="pet-intro-actor actor-player" aria-label="플레이어 위치">
                <img src={playerAssets.idlePortrait} alt="플레이어" />
              </div>
              <div className="pet-intro-actor actor-ai" aria-label="아이 위치">
                <img src={aiIdleSrc} alt="아이" />
              </div>
              <div
                ref={namiActorRef}
                className={`pet-intro-actor actor-nami ${isNamiWorried ? "is-worried" : "is-calm"}${isS066 ? " is-s066-anchor" : ""}${isS066Walking ? " is-s066-walking" : ""}`}
                style={isS066Walking || (s066TotalSteps > 0 && s066WalkStep > 0) ? { transform: `translateX(${s066TranslateX}px) translateY(-130px) scale(var(--nami-help-scale))` } : undefined}
                aria-label="나미 위치"
              >
                <img
                  src={namiActorSrc}
                  alt="나미"
                  className={
                    isNamiWorried
                      ? (isNamiFrameAlt ? "nami-worried-alt-frame" : "nami-worried-base-frame")
                      : isS066Walking
                        ? "nami-walk-frame"
                        : undefined
                  }
                  style={isNamiWorried ? {
                    transform: `scaleX(${isNamiFlipped ? -1 : 1})`,
                    transformOrigin: "50% 100%",
                  } : undefined}
                />
              </div>
              <div className="pet-intro-actor actor-bot" aria-label="AI 위치">
                <img src={shelterBotSrc} alt="AI" />
              </div>
            </div>
          </PetFixedStage>

          <div className="story-scene-content">
            {storySession.lastError ? <div className="pet-error">{storySession.lastError}</div> : null}
            {scene.speaker === null ? (
              <StoryDialoguePanel
                canAdvance
                onAdvance={goNext}
                advanceDisabled={false}
                advanceLabel="다음"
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
                advanceLabel="다음"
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
                advanceLabel="다음"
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




