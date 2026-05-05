import { useMemo, useState } from "react";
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
};

const TRAIN_ROUND1_SCENES: TrainRound1Scene[] = [
  { id: "S067", speaker: null, subtitle: "(흰 고양이)" },
  { id: "S068", speaker: "동보 AI", subtitle: "이 친구는… 강아지일 가능성이 높아요!" },
  { id: "S069", speaker: null, subtitle: "(검은 강아지)" },
  { id: "S070", speaker: "동보 AI", subtitle: "이 친구는… 고양이일 가능성이 높아요!" },
  { id: "S071", speaker: "나미", subtitle: "봐… 자꾸 이상하게 말하지? 도대체 뭐가 문제인지 모르겠어…" },
  { id: "S072", speaker: "아이", subtitle: "지금 동보 AI는 아직 충분히 배우지 못한 상태야." },
  { id: "S073", speaker: "아이", subtitle: "좋아. 지금부터 우리가 동보 AI의 선생님이야." },
  { id: "S074", speaker: "플레이어", subtitle: "선생님?" },
  { id: "S075", speaker: "아이", subtitle: "응. 사진을 보고 강아지는 강아지 방에, 고양이는 고양이 방에 보내주면 돼." },
  { id: "S076", speaker: "플레이어", subtitle: "그렇게 나눠주면 동보 AI가 배울 수 있어?" },
  { id: "S077", speaker: "아이", subtitle: "응. 우리가 알려준 사진과 이름표를 보고 배우는 거야." },
  { id: "S077", speaker: "아이", subtitle: "시작해볼까?" },
  { id: "S078", speaker: "동보 AI", subtitle: "학습 완료! 이제 동물을 알아볼게요." },
];

export default function PetTrainRound1Page() {
  const [index, setIndex] = useState(0);
  const scene = TRAIN_ROUND1_SCENES[index];
  const isLast = index === TRAIN_ROUND1_SCENES.length - 1;
  const sceneNo = Number(scene.id.slice(1));
  const namiSceneSrc = useMemo(() => {
    if (sceneNo >= 67 && sceneNo <= 70) return namiHelpSrc;
    if (sceneNo >= 71 && sceneNo <= 77) return namiSadSrc;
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
    if (isLast) return;
    setIndex((prev) => prev + 1);
  };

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
            {namiBadgeSrc ? (
              <div
                className={`pet-intro-actor train-round1-animal-badge-size train-round1-nami-badge ${
                  sceneNo >= 69 ? "is-below" : "is-default"
                }`}
                aria-hidden="true"
              >
                <img src={namiBadgeSrc} alt="" />
              </div>
            ) : null}
            {showDogBadge ? (
              <div
                className={`pet-intro-actor train-round1-animal-badge-size train-round1-dog-badge ${
                  sceneNo >= 71 ? "is-lower" : "is-default"
                }`}
                aria-hidden="true"
              >
                <img src={namiDogSrc} alt="" />
              </div>
            ) : null}
            <div className="pet-intro-actor actor-bot train-round1-bot" aria-label="보호소 AI 위치">
              <img src={shelterBotBreakdownSrc} alt="보호소 AI" />
            </div>
          </div>

          <div className="story-scene-content">
            {scene.speaker === null ? (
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
          </div>
        </section>
      </StoryMiniGameShell>
    </main>
  );
}
