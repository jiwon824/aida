import { useEffect, useMemo, useRef, useState, type KeyboardEventHandler, type CSSProperties } from "react";
import shelterBackground from "@/assets/images/story/pet/animal_shelter_background.png";
import StoryMiniGameShell from "@/features/story/shared/components/StoryMiniGameShell";
import StoryDialoguePanel from "@/features/story/shared/components/StoryDialoguePanel";
import {
  StoryCharacterDialogueLeft,
  StoryCharacterDialogueRight,
} from "@/features/story/shared/components/StoryCharacterDialogue";
import aiIdleSrc from "@/assets/sprites/characters/ai/ai-idle-1.png";
import namiHelpSrc from "@/assets/sprites/characters/nami/nami-help.png";
import namiSadSrc from "@/assets/sprites/characters/nami/nami-sad.png";
import namiCatSrc from "@/assets/sprites/characters/nami/namis-cat.png";
import namiDogSrc from "@/assets/sprites/characters/nami/namis-dog.png";
import tempUserSrc from "@/assets/sprites/characters/temp_user.png";
import shelterBotBreakdownSrc from "@/assets/sprites/characters/bot/pet/animal_shelter_bot_pixel_break_down.png";

import "@/features/story/shared/story.css";
import "@/features/story/pet/story-pet.css";

type SceneSpeaker = "나미" | "아이" | "플레이어" | "동보 AI" | null;

type TrainRound1Scene = {
  id: string;
  speaker: SceneSpeaker;
  subtitle: string;
  kind?: "dialogue" | "labeling-intro";
};

const TRAIN_ROUND1_SCENES: TrainRound1Scene[] = [
  { id: "S067", speaker: null, subtitle: "(나미가 동보AI에게 흰 고양이를 보여준다.)" },
  { id: "S068", speaker: "동보 AI", subtitle: "이 친구는… 강아지일 가능성이 높아요!" },
  { id: "S069", speaker: null, subtitle: "(이번에는 나미가 검정 강아지를 보여준다.)" },
  { id: "S070", speaker: "동보 AI", subtitle: "이 친구는… 고양이일 가능성이 높아요!" },
  { id: "S071", speaker: "나미", subtitle: "봐… 자꾸 이상하게 말하지? 도대체 뭐가 문제인지 모르겠어…" },
  { id: "S072", speaker: "아이", subtitle: "지금 동보AI는 아직 충분히 배우지 못한 상태야." },
  { id: "S073", speaker: "아이", subtitle: "지금부터 우리가 동보 AI의 선생님이 되어보자." },
  { id: "S074", speaker: "플레이어", subtitle: "선생님?" },
  { id: "S074A", speaker: null, subtitle: "", kind: "labeling-intro" },
  { id: "S075", speaker: "아이", subtitle: "응. 동보AI는 사진 속 동물이 뭔지 아직 모르거든." },
  { id: "S075", speaker: "아이", subtitle: "우리가 정답 이름표를 골라서 가르쳐주자." },
  { id: "S076", speaker: "플레이어", subtitle: "이름표를 붙이면 동보 AI가 배울 수 있어?" },
  { id: "S077", speaker: "아이", subtitle: "응. 우리가 알려준 사진과 이름표를 보고 배우는 거야." },
  { id: "S078", speaker: "아이", subtitle: "시작해볼까?" },
];

const SAMPLE_CARD_STACK = [
  { id: "dog-1", species: "dog" as const },
  { id: "cat-1", species: "cat" as const },
  { id: "dog-2", species: "dog" as const },
  { id: "cat-2", species: "cat" as const },
  { id: "dog-3", species: "dog" as const },
  { id: "cat-3", species: "cat" as const },
];

type PetTrainRound1PageProps = {
  onComplete?: () => void;
};

export default function PetTrainRound1Page({ onComplete }: PetTrainRound1PageProps) {
  const [index, setIndex] = useState(0);
  const [labelingIntroExiting, setLabelingIntroExiting] = useState(false);
  const [popupAbsorbPulse, setPopupAbsorbPulse] = useState(false);
  const [morphStyle, setMorphStyle] = useState<{ tx: number; ty: number; scale: number } | null>(null);
  const sourceStackRef = useRef<HTMLDivElement | null>(null);
  const targetStackRef = useRef<HTMLDivElement | null>(null);
  const scene = TRAIN_ROUND1_SCENES[index];
  const isLast = index === TRAIN_ROUND1_SCENES.length - 1;
  const sceneNo = Number.parseInt(scene.id.slice(1), 10);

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
  const narrator = useMemo(() => (scene.speaker ? scene.speaker : "나미"), [scene.speaker]);

  const speakerPortrait = useMemo(() => {
    if (scene.speaker === "아이") return aiIdleSrc;
    if (scene.speaker === "나미" || scene.speaker === null) return namiSceneSrc;
    if (scene.speaker === "플레이어") return tempUserSrc;
    if (scene.speaker === "동보 AI") return shelterBotBreakdownSrc;
    return undefined;
  }, [scene.speaker, namiSceneSrc]);

  const goNext = () => {
    if (isLast) {
      onComplete?.();
      return;
    }
    setIndex((prev) => prev + 1);
  };

  const beginLabelingIntroTransition = () => {
    if (scene.kind !== "labeling-intro" || labelingIntroExiting) return;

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
    const timer = window.setTimeout(() => {
      beginLabelingIntroTransition();
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [scene.kind]);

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
        <section className="story-scene-frame dialogue pet-train-round1-scene">
          <div className="story-scene-background pet-intro-background" aria-hidden="true">
            <img className="pet-intro-background-image" src={shelterBackground} alt="" />
            <div className="pet-intro-actor actor-player train-round1-player" aria-label="플레이어 위치">
              <img src={tempUserSrc} alt="플레이어" />
            </div>
            <div className="pet-intro-actor actor-ai train-round1-ai" aria-label="아이 위치">
              <img src={aiIdleSrc} alt="아이" />
            </div>
            <div className="pet-intro-actor actor-nami train-round1-nami" aria-label="나미 위치">
              <img src={namiSceneSrc} alt="나미" />
            </div>
            {scene.kind !== "labeling-intro" && namiBadgeSrc ? (
              <div
                className={`pet-intro-actor train-round1-animal-badge-size train-round1-nami-badge ${
                  sceneNo >= 69 ? "is-below" : "is-default"
                }`}
                aria-hidden="true"
              >
                <img src={namiBadgeSrc} alt="" />
              </div>
            ) : null}
            {scene.kind !== "labeling-intro" && showDogBadge ? (
              <div
                className={`pet-intro-actor train-round1-animal-badge-size train-round1-dog-badge ${
                  sceneNo >= 71 ? "is-lower" : "is-default"
                }`}
                aria-hidden="true"
              >
                <img src={namiDogSrc} alt="" />
              </div>
            ) : null}
            <div className="pet-intro-actor actor-bot train-round1-bot" aria-label="동보 AI 위치">
              <img src={shelterBotBreakdownSrc} alt="동보 AI" />
            </div>
          </div>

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
                      <img
                        src={card.species === "dog" ? namiDogSrc : namiCatSrc}
                        alt=""
                        className={`sample-card-image is-${card.species}`}
                      />
                      <div className="sample-card-nameplate" aria-hidden="true">?????</div>
                    </article>
                  ))}
                </div>
                <div className="train-round1-label-buttons" aria-hidden="true">
                  <button type="button" className="train-round1-label-button is-dog">강아지 이름표</button>
                  <button type="button" className="train-round1-label-button is-cat">고양이 이름표</button>
                </div>
              </div>
            ) : scene.speaker === null ? (
              <StoryDialoguePanel
                canAdvance
                onAdvance={goNext}
                advanceDisabled={isLast}
                advanceLabel={isLast ? "완료" : "다음"}
              >
                <p className="story-dialogue-text">{scene.subtitle}</p>
              </StoryDialoguePanel>
            ) : scene.speaker === "플레이어" ? (
              <StoryCharacterDialogueRight
                characterName={narrator}
                characterImageSrc={speakerPortrait}
                canAdvance
                onAdvance={goNext}
                advanceDisabled={isLast}
                advanceLabel={isLast ? "완료" : "다음"}
              >
                <p className="story-dialogue-text">{scene.subtitle}</p>
              </StoryCharacterDialogueRight>
            ) : (
              <StoryCharacterDialogueLeft
                characterName={narrator}
                characterImageSrc={speakerPortrait}
                canAdvance
                onAdvance={goNext}
                advanceDisabled={isLast}
                advanceLabel={isLast ? "완료" : "다음"}
              >
                <p className="story-dialogue-text">{scene.subtitle}</p>
              </StoryCharacterDialogueLeft>
            )}

            {sceneNo >= 75 || scene.kind === "labeling-intro" ? (
              <aside className={`train-round1-side-card-popup${scene.kind === "labeling-intro" ? " is-ghost" : ""}`} aria-hidden="true">
                <div
                  className={`train-round1-side-card-stack${popupAbsorbPulse ? " is-absorb-pulse" : ""}`}
                  ref={targetStackRef}
                >
                  {SAMPLE_CARD_STACK.map((card, cardIndex) => (
                    <article key={`${card.id}-side`} className={`sample-card sample-card-${cardIndex + 1}`}>
                      <img
                        src={card.species === "dog" ? namiDogSrc : namiCatSrc}
                        alt=""
                        className={`sample-card-image is-${card.species}`}
                      />
                      <div className="sample-card-nameplate" aria-hidden="true">?????</div>
                    </article>
                  ))}
                </div>
                <div className="train-round1-side-label-buttons">
                  <button type="button" className="train-round1-label-button is-dog">강아지 이름표</button>
                  <button type="button" className="train-round1-label-button is-cat">고양이 이름표</button>
                </div>
              </aside>
            ) : null}
          </div>
        </section>
      </StoryMiniGameShell>
    </main>
  );
}

