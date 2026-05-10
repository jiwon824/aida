import postOfficeBotObj1Src from "@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_obj1.webp";
import aiIdleSrc from "@/assets/sprites/characters/ai/ai-idle-1.webp";
import playerIdleSrc from "@/assets/sprites/characters/player/player_idle_1.webp";
import wonniIdleSrc from "@/assets/sprites/characters/wonni/wonni-idle.webp";
import wonniIdle1Src from "@/assets/sprites/characters/wonni/wonni-idle-1.webp";
import wonniConfusedStopSrc from "@/assets/sprites/characters/wonni/wonni-confused-stop.webp";

import type { StoryScene } from "../../types";

const WONNI_RESOLVED_FROM = 148;
const WONNI_CONFUSED_FROM = 127;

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

export function getMnistSceneSpeakerPortrait(
  scene: StoryScene,
  characterName: string,
): string | null {
  if (!isMnistScene(scene)) return null;

  if (characterName === "워니") {
    return getWonniSpriteForScene(parseMnistSceneNumber(scene.sourceId));
  }
  if (characterName === "아이") return aiIdleSrc;
  if (characterName === "우체국 AI") return postOfficeBotObj1Src;
  if (characterName === "플레이어") return playerIdleSrc;

  return null;
}
