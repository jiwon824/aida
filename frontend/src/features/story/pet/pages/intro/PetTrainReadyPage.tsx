/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useMemo, useRef, useState, type KeyboardEventHandler, type CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import { completeLearningScenario } from "@/api/learningScenarios";
import shelterBackground from "@/assets/images/story/pet/animal_shelter_background.webp";
import StoryMiniGameShell from "@/features/story/shared/components/StoryMiniGameShell";
import StoryDialoguePanel from "@/features/story/shared/components/StoryDialoguePanel";
import StorySkipButton from "@/features/story/shared/components/StorySkipButton";
import {
  StoryCharacterDialogueLeft,
  StoryCharacterDialogueRight,
} from "@/features/story/shared/components/StoryCharacterDialogue";
import aiIdleSrc from "@/assets/sprites/characters/ai/ai-idle-1.webp";
import aiIdlePortraitSrc from "@/assets/sprites/characters/portraits/ai-idle-1.webp";
import namiHelpSrc from "@/assets/sprites/characters/nami/nami-help.webp";
import namiSadSrc from "@/assets/sprites/characters/nami/nami-sad.webp";
import namiHelpPortraitSrc from "@/assets/sprites/characters/portraits/nami-help.webp";
import namiSadPortraitSrc from "@/assets/sprites/characters/portraits/nami-sad.webp";
import namiCatSrc from "@/assets/sprites/characters/nami/namis-cat.webp";
import namiDogSrc from "@/assets/sprites/characters/nami/namis-dog.webp";
import petCardSrc from "@/assets/images/story/pet/pet-card.webp";
import catNameTagSrc from "@/assets/images/story/pet/cat-name-tag.webp";
import dogNameTagSrc from "@/assets/images/story/pet/dog-name-tag.webp";
import cardBoxSrc from "@/assets/images/story/pet/card-box.webp";
import shelterBotBreakdownSrc from "@/assets/sprites/characters/bot/pet/animal_shelter_bot_pixel_break_down.webp";
import shelterBotBreakdownPortraitSrc from "@/assets/sprites/characters/portraits/animal_shelter_bot_pixel_break_down.webp";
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

import { SAMPLE_CARD_STACK, TRAIN_ROUND1_SCENES } from "./intro.script";

type PetTrainReadyPageProps = {
  onComplete?: () => void;
};

export default function PetTrainReadyPage({ onComplete }: PetTrainReadyPageProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [index, setIndex] = useState(0);
  const [labelingIntroExiting, setLabelingIntroExiting] = useState(false);
  const [popupAbsorbPulse, setPopupAbsorbPulse] = useState(false);
  const [morphStyle, setMorphStyle] = useState<{ tx: number; ty: number; scale: number } | null>(null);
  const sourceStackRef = useRef<HTMLDivElement | null>(null);
  const targetStackRef = useRef<HTMLDivElement | null>(null);
  const namiActorRef = useRef<HTMLDivElement | null>(null);
  const botActorRef = useRef<HTMLDivElement | null>(null);
  const [scene67GroupShiftPx, setScene67GroupShiftPx] = useState(0);
  const scene = TRAIN_ROUND1_SCENES[index];
  const selectedCharacterId = user?.selectedCharacter?.characterId;
  const playerAssets = getPlayerCharacterAssets(selectedCharacterId);
  const playerStageClassName = [
    "pet-intro-actor actor-player train-round1-player",
    selectedCharacterId === 2 ? "is-player2-stage-actor" : null,
  ]
    .filter(Boolean)
    .join(" ");
  const isLast = index === TRAIN_ROUND1_SCENES.length - 1;
  const sceneNo = Number.parseInt(scene.id.slice(1), 10);
  const { playSFX } = useSFX();

  useEffect(() => {
    if (scene.id === "S067" || scene.id === "S069") {
      playSFX("robot");
    }
  }, [scene.id, playSFX]);

  const namiSceneSrc = useMemo(() => {
    if (sceneNo >= 67 && sceneNo <= 70) return namiHelpSrc;
    if (sceneNo >= 71 && sceneNo <= 78) return namiSadSrc;
    return namiHelpSrc;
  }, [sceneNo]);

  const namiBadgeSrc = useMemo(() => {
    if (sceneNo >= 67) return namiCatSrc;
    return null;
  }, [sceneNo]);

  const showDogBadge = useMemo(() => sceneNo >= 69, [sceneNo]);
  const isCatBadgeHeld = sceneNo === 67;
  const isDogBadgeHeld = sceneNo === 69;
  const narrator = useMemo(() => (scene.speaker ? scene.speaker : "나미"), [scene.speaker]);

  const speakerPortrait = useMemo(() => {
    if (scene.speaker === "아이") return aiIdlePortraitSrc;
    if (scene.speaker === "나미" || scene.speaker === null) return sceneNo >= 71 && sceneNo <= 78 ? namiSadPortraitSrc : namiHelpPortraitSrc;
    if (scene.speaker === "플레이어") return playerAssets.idlePortrait;
    if (scene.speaker === "유치원 AI") return shelterBotBreakdownPortraitSrc;
    return undefined;
  }, [playerAssets.idlePortrait, scene.speaker, sceneNo]);
  const isBotBreakdownDialogue = speakerPortrait === shelterBotBreakdownPortraitSrc;
  const isNamiDialogue = speakerPortrait === namiSadPortraitSrc || speakerPortrait === namiHelpPortraitSrc;
  const isAiDialogue = speakerPortrait === aiIdlePortraitSrc;
  const isPlayerDialogue = speakerPortrait === playerAssets.idlePortrait;
  const speakerPortraitClassName = isBotBreakdownDialogue
    ? "pet-dialogue-bot-breakdown-portrait"
    : isNamiDialogue
      ? "pet-intro-nami-dialogue-portrait"
      : isAiDialogue
        ? "pet-intro-ai-dialogue-portrait"
        : isPlayerDialogue
          ? ["pet-intro-player-dialogue-portrait", getPlayerCharacterPortraitClassName(user?.selectedCharacter?.characterId)].filter(Boolean).join(" ")
          : undefined;
  const speakerPortraitBottomOffset = isBotBreakdownDialogue ? "-110px" : isNamiDialogue ? "-105px" : isAiDialogue ? "-80px" : isPlayerDialogue ? "-150px" : undefined;

  const goNext = () => {
    if (isLast) {
      if (onComplete) {
        onComplete();
      } else {
        navigate("/story/pet/train1");
      }
      return;
    }
    setIndex((prev) => prev + 1);
  };

  useAdvanceOnSpace({
    enabled: scene.kind !== "labeling-intro",
    onAdvance: goNext,
  });

  const beginLabelingIntroTransition = () => {
    if (scene.kind !== "labeling-intro" || labelingIntroExiting) return;

    playSFX("paper_attach", false, 1.0);

    const sourceRect = sourceStackRef.current?.getBoundingClientRect();
    const targetRect = targetStackRef.current?.getBoundingClientRect();
    if (sourceRect && targetRect) {
      const sourceCenterX = sourceRect.left + sourceRect.width / 2;
      const sourceCenterY = sourceRect.top + sourceRect.height / 2;
      const targetCenterX = targetRect.left + targetRect.width / 2;
      const targetCenterY = targetRect.top + targetRect.height / 2;
      const tx = targetCenterX - sourceCenterX;
      const ty = targetCenterY - sourceCenterY;
      const scale = Math.min(targetRect.width / sourceRect.width, targetRect.height / sourceRect.height);
      setMorphStyle({ tx, ty, scale });
    }

    setLabelingIntroExiting(true);
    window.setTimeout(() => {
      goNext();
      setLabelingIntroExiting(false);
      setMorphStyle(null);
      setPopupAbsorbPulse(true);
      window.setTimeout(() => setPopupAbsorbPulse(false), 320);
    }, 540);
  };

  const onLabelingIntroKeyDown: KeyboardEventHandler<HTMLDivElement> = (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    beginLabelingIntroTransition();
  };

  useEffect(() => {
    if (scene.kind !== "labeling-intro") {
      return;
    }
    playSFX("bubble_pop", false, 1.0);
    const timer = window.setTimeout(() => {
      beginLabelingIntroTransition();
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [scene.kind]);

  useEffect(() => {
    if (sceneNo !== 67) return;

    const measure = () => {
      const namiRect = namiActorRef.current?.getBoundingClientRect();
      const botRect = botActorRef.current?.getBoundingClientRect();
      if (!namiRect || !botRect) return;

      const currentGapPx = botRect.left - namiRect.right;
      const extraRightPx = 12;
      const neededShiftPx = Math.max(0, currentGapPx - 15 + extraRightPx);
      setScene67GroupShiftPx(neededShiftPx);
    };

    const raf1 = window.requestAnimationFrame(measure);
    const raf2 = window.requestAnimationFrame(() => window.requestAnimationFrame(measure));
    const retryTimer = window.setTimeout(measure, 120);
    window.addEventListener("resize", measure);
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.clearTimeout(retryTimer);
      window.removeEventListener("resize", measure);
    };
  }, [sceneNo]);

  const overlayMorphStyle: CSSProperties | undefined = morphStyle
    ? {
        ["--card-morph-tx" as string]: `${morphStyle.tx}px`,
        ["--card-morph-ty" as string]: `${morphStyle.ty}px`,
        ["--card-morph-scale" as string]: `${morphStyle.scale}`,
      }
    : undefined;

  return (
    <main className="story-page">
      <StoryMiniGameShell>
        <StorySkipButton
          getDestination={() =>
            resolveStorySkipDestination('PET', completeLearningScenario)
          }
          label="우체국으로 건너뛰기"
        />
        <section className="story-scene-frame dialogue pet-train-round1-scene">
          <PetFixedStage>
            <div className="story-scene-background pet-intro-background" aria-hidden="true">
              <img className="pet-intro-background-image" src={shelterBackground} alt="" />
              <div className={playerStageClassName} aria-label="플레이어 위치">
                <img src={playerAssets.idlePortrait} alt="플레이어" />
              </div>
              <div className="pet-intro-actor actor-ai train-round1-ai" aria-label="아이 위치">
                <img src={aiIdleSrc} alt="아이" />
              </div>
              <div
                ref={namiActorRef}
                className={`pet-intro-actor actor-nami train-round1-nami${sceneNo >= 67 && sceneNo <= 78 ? " is-nami-help-position" : ""}`}
                style={sceneNo >= 67 && scene67GroupShiftPx > 0 ? { marginLeft: `${scene67GroupShiftPx}px` } : undefined}
                aria-label="나미 위치"
              >
                <img src={namiSceneSrc} alt="나미" />
              </div>
              {scene.kind !== "labeling-intro" && namiBadgeSrc ? (
                <div
                  // namis-cat 위치 전환:
                  // - is-default: "들었을 때" 기본 위치
                  // - is-cat-lowered: "내렸을 때" 아래 위치 (S069+)
                  className={`pet-intro-actor train-round1-pet-badge-size train-round1-cat-badge ${
                    sceneNo >= 69 ? "is-cat-lowered" : "is-default"
                  } pet-scan-target${isCatBadgeHeld ? " is-scan-active" : ""}`}
                  style={sceneNo >= 67 && scene67GroupShiftPx > 0 ? { marginLeft: `${scene67GroupShiftPx}px` } : undefined}
                  aria-hidden="true"
                >
                  <img src={namiBadgeSrc} alt="" />
                </div>
              ) : null}
              {scene.kind !== "labeling-intro" && showDogBadge ? (
                <div
                  className={`pet-intro-actor train-round1-pet-badge-size train-round1-dog-badge ${
                    sceneNo >= 71 ? "is-dog-lowered" : "is-default"
                  } pet-scan-target${isDogBadgeHeld ? " is-scan-active" : ""}`}
                  style={sceneNo >= 67 && scene67GroupShiftPx > 0 ? { marginLeft: `${scene67GroupShiftPx}px` } : undefined}
                  aria-hidden="true"
                >
                  <img src={namiDogSrc} alt="" />
                </div>
              ) : null}
              <div ref={botActorRef} className="pet-intro-actor actor-bot train-round1-bot" aria-label="유치원 AI 위치">
                <img src={shelterBotBreakdownSrc} alt="유치원 AI" />
              </div>
            </div>
          </PetFixedStage>

          <div className="story-scene-content">
            {scene.kind === "labeling-intro" ? (
              <div
                className={`train-round1-card-overlay${labelingIntroExiting ? " is-exit" : ""}`}
                role="button"
                tabIndex={0}
                aria-label="사진 카드 확인 후 다음 대사로 이동"
                onClick={beginLabelingIntroTransition}
                onKeyDown={onLabelingIntroKeyDown}
                style={overlayMorphStyle}
              >
                <div className="train-round1-card-stack" aria-hidden="true" ref={sourceStackRef}>
                  {SAMPLE_CARD_STACK.map((card, cardIndex) => (
                    <article
                      key={card.id}
                      className={`sample-card sample-card-${cardIndex + 1}`}
                    >
                      <img src={petCardSrc} alt="" className="sample-card-frame" />
                      <img
                        src={card.species === "dog" ? namiDogSrc : namiCatSrc}
                        alt=""
                        className={`sample-card-image is-${card.species}`}
                      />
                    </article>
                  ))}
                </div>
                <div className="train-round1-label-buttons" aria-hidden="true">
                  <button type="button" className="train-round1-label-button is-dog" aria-label="강아지 이름표">
                    <img src={dogNameTagSrc} alt="" className="train-round1-label-image" />
                  </button>
                  <button type="button" className="train-round1-label-button is-cat" aria-label="고양이 이름표">
                    <img src={catNameTagSrc} alt="" className="train-round1-label-image" />
                  </button>
                </div>
              </div>
            ) : scene.speaker === null ? (
              <StoryDialoguePanel
                canAdvance
                onAdvance={goNext}
                advanceDisabled={false}
                advanceLabel={isLast ? "완료" : "다음"}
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
                advanceLabel={isLast ? "완료" : "다음"}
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
                advanceLabel={isLast ? "완료" : "다음"}
              >
                <p className="story-dialogue-text">{scene.subtitle}</p>
              </StoryCharacterDialogueLeft>
            )}

            {sceneNo >= 75 || scene.kind === "labeling-intro" ? (
              <aside className={`train-round1-side-card-popup${scene.kind === "labeling-intro" ? " is-ghost" : ""}`} aria-hidden="true">
                <img src={cardBoxSrc} alt="" className="train-round1-card-box-frame" />
                <div
                  className={`train-round1-side-card-stack${popupAbsorbPulse ? " is-absorb-pulse" : ""}`}
                  ref={targetStackRef}
                >
                  {SAMPLE_CARD_STACK.map((card, cardIndex) => (
                    <article key={`${card.id}-side`} className={`sample-card sample-card-${cardIndex + 1}`}>
                      <img src={petCardSrc} alt="" className="sample-card-frame" />
                      <img
                        src={card.species === "dog" ? namiDogSrc : namiCatSrc}
                        alt=""
                        className={`sample-card-image is-${card.species}`}
                      />
                    </article>
                  ))}
                </div>
                <div className="train-round1-side-label-buttons">
                  <button type="button" className="train-round1-label-button is-dog" aria-label="강아지 이름표">
                    <img src={dogNameTagSrc} alt="" className="train-round1-label-image" />
                  </button>
                  <button type="button" className="train-round1-label-button is-cat" aria-label="고양이 이름표">
                    <img src={catNameTagSrc} alt="" className="train-round1-label-image" />
                  </button>
                </div>
              </aside>
            ) : null}
          </div>
        </section>
      </StoryMiniGameShell>
    </main>
  );
}










