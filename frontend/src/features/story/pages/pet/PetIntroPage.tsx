import { useMemo, useState } from "react";
import shelterBackground from "@/assets/images/story/pet/animal_shelter_background.png";
import PetTrainRound1Page from "@/features/story/pages/pet/PetTrainRound1Page";
import StoryMiniGameShell from "@/features/story/shared/components/StoryMiniGameShell";
import StoryDialoguePanel from "@/features/story/shared/components/StoryDialoguePanel";
import { StoryCharacterDialogueLeft, StoryCharacterDialogueRight } from "@/features/story/shared/components/StoryCharacterDialogue";
import aiIdleSrc from "@/assets/sprites/characters/ai/ai-idle-1.png";
import namiDifficultySrc from "@/assets/sprites/characters/nami/nami-difficulty-left.png";
import tempUserSrc from "@/assets/sprites/characters/temp_user.png";
import shelterBotSrc from "@/assets/sprites/characters/bot/pet/animal_shelter_bot_pixel_break_down.png";


import "@/features/story/shared/story.css";
import "@/features/story/pet/story-pet.css";

type IntroScene = {
  id: string;
  speaker: "나미" | "아이" | "플레이어" | null;
  subtitle: string;
};

const INTRO_SCENES: IntroScene[] = [
  {
    id: "S061",
    speaker: null,
    subtitle:
      "(동물 보호소 안. 관리인 나미가 곤란한 표정으로 서 있다.)",
  },
  {
    id: "S062",
    speaker: "나미",
    subtitle: "어! 안녕… 우릴 도와주러 온 친구니?",
  },
  {
    id: "S063",
    speaker: "나미",
    subtitle: "우리 동물보호소 AI 친구가 자꾸 손님들의 반려동물을 헷갈려 해.",
  },
  {
    id: "S064",
    speaker: "나미",
    subtitle: "오늘만 벌써 다섯 번이나 틀렸어.",
  },
  {
    id: "S065",
    speaker: "아이",
    subtitle: "그럼 우리가 한번 도와볼까?",
  },
  {
    id: "S066",
    speaker: "플레이어",
    subtitle: "응, 좋아!",
  },
  {
    id: "S066",
    speaker: "플레이어",
    subtitle: "지금 동보AI는 어떤 상태야?",
  },
  {
    id: "S066",
    speaker: "나미",
    subtitle: "어떤 상태인지 직접 보여줄게.",
  },
];

export default function PetIntroPage() {
  const [phase, setPhase] = useState<"intro" | "train1-guide">("intro");
  const [index, setIndex] = useState(0);
  const scene = INTRO_SCENES[index];
  const isLast = index === INTRO_SCENES.length - 1;
  const narrator = useMemo(() => (scene.speaker ? scene.speaker : "나미"), [scene.speaker]);
  const speakerPortrait = useMemo(() => {
    if (scene.speaker === "아이") return aiIdleSrc;
    if (scene.speaker === "나미" || scene.speaker === null) return namiDifficultySrc;
    if (scene.speaker === "플레이어") return tempUserSrc;
    return undefined;
  }, [scene.speaker]);

  const goNext = () => {
    if (isLast) {
      setPhase("train1-guide");
      return;
    }
    setIndex((prev) => prev + 1);
  };

  if (phase === "train1-guide") {
    return <PetTrainRound1Page />;
  }

  return (
    <main className="story-page">
      <StoryMiniGameShell>
        <section className="story-scene-frame dialogue pet-intro-scene">
          <div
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
            <div className="pet-intro-actor actor-nami" aria-label="나미 위치">
              <img src={namiDifficultySrc} alt="나미" />
            </div>
            <div className="pet-intro-actor actor-bot" aria-label="AI 위치">
              <img src={shelterBotSrc} alt="AI" />
            </div>
          </div>

          <div className="story-scene-content">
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
