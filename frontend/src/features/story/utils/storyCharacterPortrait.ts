import postOfficeBotSrc from "@/assets/sprites/characters/portraits/postoffice_bot.webp";
import aiIdleSrc from "@/assets/sprites/characters/portraits/ai-idle-1.webp";
import cappyIdleSrc from "@/assets/sprites/characters/portraits/cappy-idle.webp";
import hohoIdleSrc from "@/assets/sprites/characters/portraits/hoho-idle.webp";
import namiIdleSrc from "@/assets/sprites/characters/portraits/nami-idle.webp";
import wonniIdleSrc from "@/assets/sprites/characters/portraits/wonni-idle.webp";
import { getPlayerCharacterAssets } from "./playerCharacterAssets";

type ResolveStoryCharacterPortraitParams = {
  portraitKey?: string;
  characterName: string;
  selectedCharacterId?: number | null;
};

const STORY_CHARACTER_PORTRAITS_BY_KEY: Partial<Record<string, string>> = {
  aiIdle: aiIdleSrc,
  cappyIdle: cappyIdleSrc,
  hohoIdle: hohoIdleSrc,
  namiIdle: namiIdleSrc,
  wonniIdle: wonniIdleSrc,
  postOfficeBot: postOfficeBotSrc,
};

const STORY_CHARACTER_PORTRAITS_BY_NAME: Partial<Record<string, string>> = {
  "\uC544\uC774": aiIdleSrc,
  "\uCE74\uD53C": cappyIdleSrc,
  "\uB098\uBBF8": namiIdleSrc,
  "\uC6CC\uB2C8": wonniIdleSrc,
  "\uD638\uD638": hohoIdleSrc,
  "\uC6B0\uCCB4\uAD6D AI": postOfficeBotSrc,
};

export function resolveStoryCharacterPortrait({
  portraitKey,
  characterName,
  selectedCharacterId,
}: ResolveStoryCharacterPortraitParams) {
  if (portraitKey === 'playerPortrait' || characterName === "\uD50C\uB808\uC774\uC5B4") {
    return getPlayerCharacterAssets(selectedCharacterId).idlePortrait;
  }

  if (portraitKey && STORY_CHARACTER_PORTRAITS_BY_KEY[portraitKey]) {
    return STORY_CHARACTER_PORTRAITS_BY_KEY[portraitKey];
  }

  return STORY_CHARACTER_PORTRAITS_BY_NAME[characterName];
}
