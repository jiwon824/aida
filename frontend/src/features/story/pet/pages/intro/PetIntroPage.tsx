import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import shelterBackground from "@/assets/images/story/pet/animal_shelter_background.webp";
import StoryMiniGameShell from "@/features/story/shared/components/StoryMiniGameShell";
import StoryDialoguePanel from "@/features/story/shared/components/StoryDialoguePanel";
import { StoryCharacterDialogueLeft, StoryCharacterDialogueRight } from "@/features/story/shared/components/StoryCharacterDialogue";
import aiIdleSrc from "@/assets/sprites/characters/ai/ai-idle-1.webp";
import namiDifficultySrc from "@/assets/sprites/characters/nami/nami-difficulty-left.webp";
import namiDifficultyWorriedSrc from "@/assets/sprites/characters/nami/nami-difficulty.webp";
import namiWalk1Src from "@/assets/sprites/characters/nami/difficulty-walk/difficulty-walk-1.webp";
import namiWalk2Src from "@/assets/sprites/characters/nami/difficulty-walk/difficulty-walk-2.webp";
import tempUserSrc from "@/assets/sprites/characters/temp_user.webp";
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

import "@/features/story/shared/story.css";
import "@/features/story/pet/css/story-pet.css";

import { INTRO_SCENES } from "./intro.script";
import PetTrainReadyPage from "./PetTrainReadyPage";

export default function PetIntroPage() {
  const navigate = useNavigate();
    const storySession = usePetStorySession();
  const dispatch = usePetStorySessionDispatch();
  const [index, setIndex] = useState(0);
  const [isNamiFrameAlt, setIsNamiFrameAlt] = useState(false);
  const [isS066Walking, setIsS066Walking] = useState(false);
  const [s066WalkStep, setS066WalkStep] = useState(0);
  const [s066TotalSteps, setS066TotalSteps] = useState(4);
  const [s066WalkDeltaX, setS066WalkDeltaX] = useState(0);
  const [s066WalkFrameAlt, setS066WalkFrameAlt] = useState(false);
  const [isTrainReadyPhase, setIsTrainReadyPhase] = useState(false);
  const scene = INTRO_SCENES[index];
  const isLast = index === INTRO_SCENES.length - 1;
  const isNamiWorried = scene.id === "S061";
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
    if (scene.speaker === "아이") return aiIdleSrc;
    if (scene.speaker === "나미" || scene.speaker === null) return namiDifficultySrc;
    if (scene.speaker === "플레이어") return tempUserSrc;
    return undefined;
  }, [scene.speaker]);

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

  useEffect(() => {
    if (!isNamiWorried) {
      setIsNamiFrameAlt(false);
      return;
    }

    let toggleCount = 0;
    const timer = window.setInterval(() => {
      if (toggleCount >= 6) {
        window.clearInterval(timer);
        setIsNamiFrameAlt(false);
        return;
      }
      setIsNamiFrameAlt((prev) => !prev);
      toggleCount += 1;
    }, 300);

    return () => {
      window.clearInterval(timer);
    };
  }, [isNamiWorried]);

  useEffect(() => {
    if (!isS066Walking) {
      setS066WalkFrameAlt(false);
      return;
    }

    const frameTimer = window.setInterval(() => {
      setS066WalkFrameAlt((prev) => !prev);
    }, 110);

    return () => {
      window.clearInterval(frameTimer);
    };
  }, [isS066Walking]);

  const startS066WalkAndAdvance = () => {
    if (isS066Walking) return;

    const sceneBackgroundEl = sceneBackgroundRef.current;
    const namiRect = namiActorRef.current?.getBoundingClientRect();
    if (!sceneBackgroundEl || !namiRect) {
      setIsTrainReadyPhase(true);
      return;
    }

    const rootStyle = window.getComputedStyle(document.documentElement);
    const namiHelpPosXRaw = rootStyle.getPropertyValue("--nami-help-pos-x").trim();
    const namiHelpPosX = Number.parseFloat(namiHelpPosXRaw);
    if (!Number.isFinite(namiHelpPosX)) {
      setIsTrainReadyPhase(true);
      return;
    }

    const sceneRect = sceneBackgroundEl.getBoundingClientRect();
    const targetLeftBase = namiHelpPosXRaw.endsWith("%")
      ? sceneRect.left + (sceneRect.width * namiHelpPosX) / 100
      : sceneRect.left + namiHelpPosX;
    const targetLeft = targetLeftBase;
    const stepPx = 12;
    const stopEarlySteps = 5;
    const deltaXRaw = Math.max(0, targetLeft - namiRect.left);
    const deltaX = Math.max(0, deltaXRaw - stepPx * stopEarlySteps);
    const totalSteps = Math.max(4, Math.ceil(deltaX / stepPx));
    let step = 0;

    setS066WalkDeltaX(deltaX);
    setS066WalkStep(0);
    setS066TotalSteps(totalSteps);
    setS066WalkFrameAlt(false);
    setIsS066Walking(true);

    const timer = window.setInterval(() => {
      step += 1;
      setS066WalkStep(step);
      if (step >= totalSteps) {
        window.clearInterval(timer);
        setIsS066Walking(false);
        setIsTrainReadyPhase(true);
      }
    }, 150);
  };

  const goNext = () => {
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

  const s066TranslateX = isS066Walking && s066TotalSteps > 0
    ? (s066WalkDeltaX * s066WalkStep) / s066TotalSteps
    : 0;

  if (isTrainReadyPhase) {
    return (
      <PetTrainReadyPage
        onComplete={() => {
          navigate("/story/pet/train1/temp");
        }}
      />
    );
  }

  return (
    <main className="story-page">
      <StoryMiniGameShell>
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
                <img src={tempUserSrc} alt="플레이어" />
              </div>
              <div className="pet-intro-actor actor-ai" aria-label="아이 위치">
                <img src={aiIdleSrc} alt="아이" />
              </div>
              <div
                ref={namiActorRef}
                className={`pet-intro-actor actor-nami ${isNamiWorried ? "is-worried" : "is-calm"}${isS066 ? " is-s066-anchor" : ""}${isS066Walking ? " is-s066-walking" : ""}`}
                style={isS066Walking ? { transform: `translateX(${s066TranslateX}px) translateY(-130px) scale(var(--nami-help-scale))` } : undefined}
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






