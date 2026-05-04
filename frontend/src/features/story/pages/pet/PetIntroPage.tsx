import { useMemo, useState } from "react";
import shelterBackground from "@/assets/images/story/pet/animal_shelter_background.png";
import StoryMiniGameShell from "@/features/story/shared/components/StoryMiniGameShell";
import { StoryCharacterDialogueLeft } from "@/features/story/shared/components/StoryCharacterDialogue";
import aiIdleSrc from "@/assets/sprites/characters/ai/ai-idle.png";
import namiDifficultySrc from "@/assets/sprites/characters/nami/nami-difficulty.png";
import tempUserSrc from "@/assets/sprites/characters/temp_user.png";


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
      "(동물보호소 거리. 색이 흐릿함. 곰 나미가 곤란한 표정으로 서 있다.)",
  },
  {
    id: "S062",
    speaker: "나미",
    subtitle: "어! 안녕… 새로 온 친구니?",
  },
  {
    id: "S063",
    speaker: "나미",
    subtitle: "우리 동물보호소 AI 친구가 자꾸 손님들 반려동물을 잘못 알아봐.",
  },
  {
    id: "S064",
    speaker: "나미",
    subtitle: "오늘만 벌써 다섯 번이나 헷갈렸어.",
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
];

export default function PetIntroPage() {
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
    if (isLast) return;
    setIndex((prev) => prev + 1);
  };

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
            <div className="pet-intro-color-dot white" aria-label="나미 위치">
              플레이어
            </div>
            <div className="pet-intro-color-dot blue" aria-label="동보 위치">
              아이
            </div>
            <div className="pet-intro-color-dot red" aria-label="아이 위치">
              나미
            </div>
            <div className="pet-intro-color-dot black" aria-label="플레이어 위치">
              플레이어
            </div>
          </div>

          <div className="story-scene-content">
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
          </div>
        </section>
      </StoryMiniGameShell>
    </main>
  );
}
