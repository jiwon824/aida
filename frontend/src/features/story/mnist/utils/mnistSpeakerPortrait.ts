import postOfficeBotObj1Src from "@/assets/sprites/characters/portraits/postoffice_bot_pixel_obj1.webp";
import aiIdleSrc from "@/assets/sprites/characters/portraits/ai-idle-1.webp";
import wonniIdleSrc from "@/assets/sprites/characters/portraits/wonni-idle.webp";
import wonniIdle1Src from "@/assets/sprites/characters/portraits/wonni-idle-1.webp";
import wonniConfusedStopSrc from "@/assets/sprites/characters/portraits/wonni-confused-stop.webp";

import type { StoryScene } from "../../types";
import {
  getPlayerCharacterAssets,
  getPlayerCharacterPortraitClassName,
} from "../../utils/playerCharacterAssets";

const WONNI_RESOLVED_FROM = 148;
const WONNI_CONFUSED_FROM = 127;

export type MnistSpeakerPortraitConfig = {
  imageSrc: string;
  portraitClassName?: string;
  portraitBottomOffset?: string;
};

function parseMnistSceneNumber(sourceId: string | undefined): number | null {
  if (!sourceId?.startsWith("S")) return null;
  const n = Number(sourceId.slice(1));
  return Number.isNaN(n) ? null : n;
}

function isMnistScene(scene: StoryScene): boolean {
  return scene.id.startsWith("mnist-");
}

function getWonniSpriteForScene(sceneNumber: number | null): string {
  if (sceneNumber === null) return wonniIdleSrc;
  if (sceneNumber >= WONNI_RESOLVED_FROM) return wonniIdle1Src;
  if (sceneNumber >= WONNI_CONFUSED_FROM) return wonniConfusedStopSrc;
  return wonniIdleSrc;
}

function getWonniPortraitConfig(sceneNumber: number | null): MnistSpeakerPortraitConfig {
  const imageSrc = getWonniSpriteForScene(sceneNumber);

  if (imageSrc === wonniConfusedStopSrc) {
    return {
      imageSrc,
      portraitClassName: "mnist-dialogue-wonni-confused-stop-portrait",
      portraitBottomOffset: "-80px",
    };
  }

  if (imageSrc === wonniIdle1Src) {
    return {
      imageSrc,
      portraitClassName: "mnist-dialogue-wonni-idle-1-portrait",
      portraitBottomOffset: "-70px",
    };
  }

  return { imageSrc };
}

export function getMnistSceneSpeakerPortraitConfig(
  scene: StoryScene,
  characterName: string,
  selectedCharacterId?: number | null,
): MnistSpeakerPortraitConfig | null {
  if (!isMnistScene(scene)) return null;

  if (characterName === "\uC6CC\uB2C8") {
    return getWonniPortraitConfig(parseMnistSceneNumber(scene.sourceId));
  }
  if (characterName === "\uC544\uC774") {
    return {
      imageSrc: aiIdleSrc,
      portraitClassName: "mnist-dialogue-ai-portrait",
      portraitBottomOffset: "-80px",
    };
  }
  if (characterName === "\uC6B0\uCCB4\uAD6D AI") {
    return { imageSrc: postOfficeBotObj1Src };
  }
  if (characterName === "\uD50C\uB808\uC774\uC5B4") {
    return {
      imageSrc: getPlayerCharacterAssets(selectedCharacterId).idlePortrait,
      portraitClassName: [
        "mnist-dialogue-player-portrait",
        getPlayerCharacterPortraitClassName(selectedCharacterId),
      ].filter(Boolean).join(" "),
      portraitBottomOffset: "-150px",
    };
  }

  return null;
}

export function getMnistSceneSpeakerPortrait(
  scene: StoryScene,
  characterName: string,
  selectedCharacterId?: number | null,
): string | null {
  return getMnistSceneSpeakerPortraitConfig(scene, characterName, selectedCharacterId)?.imageSrc ?? null;
}
