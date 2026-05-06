import { useEffect, useState } from "react";

import postOfficeBotSrc from "@/assets/images/story/mnist/postoffice_bot.webp";
import aiIdleSrc from "@/assets/sprites/characters/ai/ai-idle.webp";
import tempUserSrc from "@/assets/sprites/characters/temp_user.webp";
import wonniIdleSrc from "@/assets/sprites/characters/wonni/wonni-idle.webp";
import wonniLetterPileSrc from "@/assets/sprites/characters/wonni/wonni-letter-pile.webp";
import wonniConfusedStopSrc from "@/assets/sprites/characters/wonni/wonni-confused-stop.webp";
import wonniConfusedStop2Src from "@/assets/sprites/characters/wonni/wonni-confused-stop-2.webp";
import wonniConfusedWalk1Src from "@/assets/sprites/characters/wonni/wonni-confused-walk-1.webp";
import wonniConfusedWalk2Src from "@/assets/sprites/characters/wonni/wonni-confused-walk-2.webp";

import type { StoryScene } from "../../types";
import MnistSceneBackground from "./MnistSceneBackground";

type MnistStoryVisualProps = {
  scene?: StoryScene;
};

type WonniPhase = "walking" | "idle";

const WONNI_CONFUSED_PACE_ANIMATION = "mnist-wonni-confused-pace";
const WONNI_WALK_TO_GUIDE_ANIMATION = "mnist-wonni-walk-to-guide";

// MNIST 씬의 sourceId(예: 'S128')에서 숫자만 추출
function parseMnistSceneNumber(sourceId: string | undefined): number | null {
  if (!sourceId?.startsWith("S")) return null;
  const n = Number(sourceId.slice(1));
  return Number.isNaN(n) ? null : n;
}

// S128 이후로는 워니가 아이 옆에 위치, 아이는 좌향.
// S128~S131은 talking 모션(stop ↔ stop-2 반복), S132 이후는 stop 한 장 정지.
const WONNI_NEAR_GUIDE_FROM = 128;
const WONNI_TALKING_FROM = 128;
const WONNI_TALKING_TO = 131;

export default function MnistStoryVisual({ scene }: MnistStoryVisualProps) {
  const sceneSourceId = scene?.sourceId;
  const sceneNumber = parseMnistSceneNumber(sceneSourceId);
  const isWonniConfused = sceneNumber === 127;
  const isWonniWalkingToGuide = sceneNumber === 128;
  const isWonniNearGuide =
    sceneNumber !== null && sceneNumber >= WONNI_NEAR_GUIDE_FROM;
  const isWonniTalking =
    sceneNumber !== null &&
    sceneNumber >= WONNI_TALKING_FROM &&
    sceneNumber <= WONNI_TALKING_TO;
  const isGuideFacingLeft = isWonniNearGuide;

  const [wonniPhase, setWonniPhase] = useState<WonniPhase>("walking");

  useEffect(() => {
    if (isWonniConfused || isWonniWalkingToGuide) {
      setWonniPhase("walking");
    }
  }, [isWonniConfused, isWonniWalkingToGuide, scene?.id]);

  const showConfusedWalk = isWonniConfused && wonniPhase === "walking";
  const showWalkToGuide = isWonniWalkingToGuide && wonniPhase === "walking";
  // S128 도착 이후 + S129~S131 — 아이 옆에서 stop ↔ stop-2 두 프레임 반복
  const showTalkingNearGuide = isWonniTalking && !showWalkToGuide;
  // S132 — 아이 옆에서 stop 한 장으로 정지
  const showStillNearGuide =
    isWonniNearGuide && !isWonniTalking && !showWalkToGuide;

  return (
    <div className="mnist-stage-wrapper" aria-hidden="true">
      <div className="mnist-stage">
        <MnistSceneBackground />
        <div className="mnist-character mnist-character-ai">
          <img
            className="mnist-character-image"
            src={postOfficeBotSrc}
            alt=""
          />
        </div>
        {showConfusedWalk ? (
          <div
            className="mnist-character mnist-character-wonni mnist-character-wonni-confused"
            onAnimationEnd={(event) => {
              if (event.animationName === WONNI_CONFUSED_PACE_ANIMATION) {
                setWonniPhase("idle");
              }
            }}
          >
            <div className="mnist-character-wonni-direction">
              <img
                className="mnist-character-frame"
                src={wonniConfusedWalk1Src}
                alt=""
              />
              <img
                className="mnist-character-frame"
                src={wonniConfusedWalk2Src}
                alt=""
              />
            </div>
          </div>
        ) : showWalkToGuide ? (
          <div
            className="mnist-character mnist-character-wonni mnist-character-wonni-walk-to-guide"
            onAnimationEnd={(event) => {
              if (event.animationName === WONNI_WALK_TO_GUIDE_ANIMATION) {
                setWonniPhase("idle");
              }
            }}
          >
            <img
              className="mnist-character-frame"
              src={wonniConfusedWalk1Src}
              alt=""
            />
            <img
              className="mnist-character-frame"
              src={wonniConfusedWalk2Src}
              alt=""
            />
          </div>
        ) : showTalkingNearGuide ? (
          <div className="mnist-character mnist-character-wonni mnist-character-wonni-near-guide mnist-character-wonni-talking">
            <img
              className="mnist-character-frame"
              src={wonniConfusedStopSrc}
              alt=""
            />
            <img
              className="mnist-character-frame"
              src={wonniConfusedStop2Src}
              alt=""
            />
          </div>
        ) : showStillNearGuide ? (
          <div className="mnist-character mnist-character-wonni mnist-character-wonni-near-guide">
            <img
              className="mnist-character-image"
              src={wonniConfusedStopSrc}
              alt=""
            />
          </div>
        ) : isWonniConfused ? (
          <div className="mnist-character mnist-character-wonni">
            <img
              className="mnist-character-image"
              src={wonniConfusedStopSrc}
              alt=""
            />
          </div>
        ) : (
          <div className="mnist-character mnist-character-wonni">
            <img className="mnist-character-image" src={wonniIdleSrc} alt="" />
          </div>
        )}
        <div className="mnist-prop mnist-prop-letter-pile">
          <img
            className="mnist-character-image"
            src={wonniLetterPileSrc}
            alt=""
          />
        </div>
        <div
          className={`mnist-character mnist-character-guide${isGuideFacingLeft ? " mnist-character-guide-facing-left" : ""}`}
        >
          <img className="mnist-character-image" src={aiIdleSrc} alt="" />
        </div>
        <div className="mnist-character mnist-character-player">
          <img className="mnist-character-image" src={tempUserSrc} alt="" />
        </div>
      </div>
    </div>
  );
}
