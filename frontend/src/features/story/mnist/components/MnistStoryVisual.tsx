import { useEffect, useState } from "react";

import postOfficeBotObj1Src from "@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_obj1.webp";
import postOfficeBotObj2Src from "@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_obj2.webp";
import aiIdleSrc from "@/assets/sprites/characters/ai/ai-idle.webp";
import aiIdle5Src from "@/assets/sprites/characters/ai/ai-idle-5.webp";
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
const WONNI_NEAR_GUIDE_FROM = 128;

export default function MnistStoryVisual({ scene }: MnistStoryVisualProps) {
  const sceneSourceId = scene?.sourceId;
  const sceneNumber = parseMnistSceneNumber(sceneSourceId);
  const isWonniConfused = sceneNumber === 127;
  const isWonniWalkingToGuide = sceneNumber === 128;
  const isWonniNearGuide =
    sceneNumber !== null && sceneNumber >= WONNI_NEAR_GUIDE_FROM;
  const isGuideFacingLeft = isWonniNearGuide;
  // S136 — 우체국 AI가 "3"을 "5"로 잘못 인식한 순간을 시각화
  const showAiMisreadBubble = sceneNumber === 136;

  // 화자 기반 talking 제스처: 본인이 대사 중일 때만 양팔 번갈아 모션
  const currentSpeaker = scene?.speaker;
  const isWonniSpeaking = currentSpeaker === "워니";
  const isAiSpeaking = currentSpeaker === "우체국 AI";
  const isGuideSpeaking = currentSpeaker === "아이";

  const [wonniPhase, setWonniPhase] = useState<WonniPhase>("walking");

  useEffect(() => {
    if (isWonniConfused || isWonniWalkingToGuide) {
      setWonniPhase("walking");
    }
  }, [isWonniConfused, isWonniWalkingToGuide, scene?.id]);

  const showConfusedWalk = isWonniConfused && wonniPhase === "walking";
  const showWalkToGuide = isWonniWalkingToGuide && wonniPhase === "walking";
  // 아이 옆 정지 자세 — 화자가 워니면 talking, 아니면 static
  const inNearGuidePose = isWonniNearGuide && !showWalkToGuide;
  const showNearGuideTalking = inNearGuidePose && isWonniSpeaking;
  const showNearGuideStill = inNearGuidePose && !isWonniSpeaking;

  // 캐릭터별 말풍선 — 캐릭터 div의 자식으로 들어가 위치 자동 따라감
  // TODO[debug]: 4인 위치 확인용 디버그 라벨. 끝나면 각 캐릭터의 디버그 라벨 줄 삭제.
  const aiDebugBubble = (
    <div
      className="mnist-speech-bubble mnist-speech-bubble-left mnist-bubble-anchor-above"
      aria-hidden="true"
    >
      AI
    </div>
  );
  const wonniDebugBubble = (
    <div
      className="mnist-speech-bubble mnist-speech-bubble-left mnist-bubble-anchor-above"
      aria-hidden="true"
    >
      워니
    </div>
  );
  const guideDebugBubble = (
    <div
      className="mnist-speech-bubble mnist-speech-bubble-left mnist-bubble-anchor-above"
      aria-hidden="true"
    >
      아이
    </div>
  );
  const playerDebugBubble = (
    <div
      className="mnist-speech-bubble mnist-speech-bubble-right mnist-bubble-anchor-above"
      aria-hidden="true"
    >
      나
    </div>
  );
  // /TODO[debug]

  // S136 우체국 AI 위 "5?" 말풍선 (production 콘텐츠)
  const aiMisreadBubble = showAiMisreadBubble ? (
    <div
      className="mnist-speech-bubble mnist-speech-bubble-left mnist-bubble-anchor-above"
      aria-hidden="true"
    >
      <strong style={{ fontSize: 22, fontWeight: 800 }}>5?</strong>
    </div>
  ) : null;

  return (
    <div className="mnist-stage-wrapper" aria-hidden="true">
      <div className="mnist-stage">
        <MnistSceneBackground />
        {isAiSpeaking ? (
          <div className="mnist-character mnist-character-ai mnist-character-ai-talking">
            <img
              className="mnist-character-frame"
              src={postOfficeBotObj1Src}
              alt=""
            />
            <img
              className="mnist-character-frame"
              src={postOfficeBotObj2Src}
              alt=""
            />
            {aiDebugBubble}
            {aiMisreadBubble}
          </div>
        ) : (
          <div className="mnist-character mnist-character-ai">
            <img
              className="mnist-character-image"
              src={postOfficeBotObj1Src}
              alt=""
            />
            {aiDebugBubble}
            {aiMisreadBubble}
          </div>
        )}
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
            {wonniDebugBubble}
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
            {wonniDebugBubble}
          </div>
        ) : showNearGuideTalking ? (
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
            {wonniDebugBubble}
          </div>
        ) : showNearGuideStill ? (
          <div className="mnist-character mnist-character-wonni mnist-character-wonni-near-guide">
            <img
              className="mnist-character-image"
              src={wonniConfusedStopSrc}
              alt=""
            />
            {wonniDebugBubble}
          </div>
        ) : isWonniConfused ? (
          <div className="mnist-character mnist-character-wonni">
            <img
              className="mnist-character-image"
              src={wonniConfusedStopSrc}
              alt=""
            />
            {wonniDebugBubble}
          </div>
        ) : (
          <div className="mnist-character mnist-character-wonni">
            <img className="mnist-character-image" src={wonniIdleSrc} alt="" />
            {wonniDebugBubble}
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
          className={`mnist-character mnist-character-guide${isGuideFacingLeft ? " mnist-character-guide-facing-left" : ""}${isGuideSpeaking ? " mnist-character-guide-talking" : ""}`}
        >
          {isGuideSpeaking ? (
            <>
              <img className="mnist-character-frame" src={aiIdleSrc} alt="" />
              <img className="mnist-character-frame" src={aiIdle5Src} alt="" />
            </>
          ) : (
            <img className="mnist-character-image" src={aiIdleSrc} alt="" />
          )}
          {guideDebugBubble}
        </div>
        <div className="mnist-character mnist-character-player">
          <img className="mnist-character-image" src={tempUserSrc} alt="" />
          {playerDebugBubble}
        </div>
      </div>
    </div>
  );
}
