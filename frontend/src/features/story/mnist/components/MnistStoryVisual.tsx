/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";

import postOfficeBotObj1Src from "@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_obj1.webp";
import postOfficeBotObj2Src from "@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_obj2.webp";
import aiIdleSrc from "@/assets/sprites/characters/ai/ai-idle-1.padded.webp";
import aiIdle7Src from "@/assets/sprites/characters/ai/ai-idle-7.webp";
import wonniIdleSrc from "@/assets/sprites/characters/wonni/wonni-idle.webp";
import wonniLetterPileSrc from "@/assets/sprites/characters/wonni/wonni-letter-pile.webp";
import wonniConfusedStopSrc from "@/assets/sprites/characters/wonni/wonni-confused-stop.webp";
import wonniConfusedStop2Src from "@/assets/sprites/characters/wonni/wonni-confused-stop-2.webp";
import wonniIdle1Src from "@/assets/sprites/characters/wonni/wonni-idle-1.webp";
import wonniIdleStopSrc from "@/assets/sprites/characters/wonni/wonni-idle-stop.webp";
import wonniConfusedWalk1Src from "@/assets/sprites/characters/wonni/wonni-confused-walk-1.webp";
import wonniConfusedWalk2Src from "@/assets/sprites/characters/wonni/wonni-confused-walk-2.webp";

import type { StoryScene } from "../../types";
import { getPlayerCharacterAssets } from "../../utils/playerCharacterAssets";
import MnistSceneBackground from "./MnistSceneBackground";
import { useSFX } from "../../shared/hooks/useSFX";
import type {
  MnistDiscoveryHandwritingPhase,
  MnistDiscoveryPostOfficeAiVariant,
} from "./MnistDiscoveryHandwritingScene";

type MnistStoryVisualProps = {
  scene?: StoryScene;
  hideAmbientCharacters?: boolean;
  discoveryPhase?: MnistDiscoveryHandwritingPhase | null;
  discoveryResultDigit?: number | null;
  discoveryDrawingDataUrl?: string | null;
  discoveryShowAction?: boolean;
  selectedCharacterId?: number | null;
  onDiscoveryComplete?: (
    predictedDigit?: number,
    drawingDataUrl?: string,
  ) => void;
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
// 단 S148부터는 아이가 다시 우향 (선택지/피드백 단계에서 플레이어 쪽으로 돌아섬)
const GUIDE_FACES_RIGHT_FROM = 148;
// S148부터 워니가 더 이상 헷갈려하지 않음 → 말할 때 idle 톤의 제스처로 전환
const WONNI_RESOLVED_FROM = 148;

export default function MnistStoryVisual({
  scene,
  hideAmbientCharacters = false,
  discoveryPhase = null,
  discoveryResultDigit = null,
  discoveryDrawingDataUrl = null,
  discoveryShowAction = true,
  selectedCharacterId = null,
  onDiscoveryComplete,
}: MnistStoryVisualProps) {
  const sceneSourceId = scene?.sourceId;
  const sceneNumber = parseMnistSceneNumber(sceneSourceId);
  const isWonniConfused = sceneNumber === 127;
  const isWonniWalkingToGuide = sceneNumber === 128;
  const isWonniNearGuide =
    sceneNumber !== null && sceneNumber >= WONNI_NEAR_GUIDE_FROM;
  // 워니 옆 구간(S128+) 중 S147까지만 좌향 → S148+는 다시 기본 우향
  const isGuideFacingLeft =
    isWonniNearGuide &&
    sceneNumber !== null &&
    sceneNumber < GUIDE_FACES_RIGHT_FROM;
  // S148+ 워니가 헷갈림 해소 후 — 정지/말하기 모두 idle 톤으로 전환
  // still: 가만히 있는 프레임 (talking 토글의 A 프레임도 겸함)
  // gesture: 양팔 제스처 프레임 (talking 토글 B 프레임 전용)
  const isWonniResolved =
    sceneNumber !== null && sceneNumber >= WONNI_RESOLVED_FROM;
  const wonniNearGuideStillSrc = isWonniResolved
    ? wonniIdle1Src
    : wonniConfusedStopSrc;
  const wonniNearGuideGestureSrc = isWonniResolved
    ? wonniIdleStopSrc
    : wonniConfusedStop2Src;
  // S136 — 우체국 AI가 "3"을 "5"로 잘못 인식한 순간을 시각화
  const showAiMisreadBubble = sceneNumber === 136;
  // S131 — 3번 편지가 5번지로 잘못 간 사례 (3번 편지 + 빨간 X)
  const showWonniWrongLetterBubble = sceneNumber === 131;
  // S143 — 워니가 "어떻게 보여줘야 해?" 묻는 순간
  const showWonniQuestionBubble = sceneNumber === 143;
  // S145 — 아이가 "주소엔 3만 있는 게 아니니까…" 0~9 모든 숫자 강조
  const showGuideAllDigitsBubble = sceneNumber === 145;
  // S150, S178 — 아이 "맞아." 정답 피드백 (빨간 원)
  const showGuideCorrectBubble = sceneNumber === 150 || sceneNumber === 178;
  // S152, S156 — 아이가 오답 선택에 답해주는 순간 (빨간 X)
  const showGuideIncorrectBubble = sceneNumber === 152 || sceneNumber === 156;
  // S161, S162, S181, S186 — 아이가 "써보자/써봐" 안내 시 연필
  const showGuidePencilBubble =
    sceneNumber === 161 ||
    sceneNumber === 162 ||
    sceneNumber === 181 ||
    sceneNumber === 186;
  // S177 — 우체국 AI "이번엔 3 같아요!" (3!)
  const showAi3Bubble = sceneNumber === 177;
  // S179 — 워니 놀람/감탄 (!!)
  const showWonniExclamationBubble = sceneNumber === 179;
  // S183, S188 — 워니 "잘 알아봤어/잘 맞혔네" 정답 (빨간 원)
  const showWonniCircleBubble = sceneNumber === 183 || sceneNumber === 188;
  // S184 — 워니 "아직 헷갈리나 봐" 오답 (빨간 X)
  const showWonniXBubble = sceneNumber === 184;
  const isMnistIntroOpeningScene = scene?.id === "mnist-s127";
  const playerAssets = getPlayerCharacterAssets(selectedCharacterId);

  // 화자 기반 talking 제스처: 본인이 대사 중일 때만 양팔 번갈아 모션
  const currentSpeaker = scene?.speaker;
  const isWonniSpeaking = currentSpeaker === "워니";
  const isAiSpeaking = currentSpeaker === "우체국 AI";
  const isGuideSpeaking = currentSpeaker === "아이";

  // wonniPhase: 씬이 바뀔 때마다 동기적으로 "walking"으로 초기화
  // useEffect 비동기 리셋 대신 [phase, sceneId] 튜플로 관리하여 Race Condition 방지
  const [wonniPhaseState, setWonniPhaseState] = useState<{ phase: WonniPhase; sceneId: string | undefined }>({
    phase: "walking",
    sceneId: scene?.id,
  });
  const { playSFX, stopSFX } = useSFX();

  // 씬이 걷기 씬으로 바뀐 경우 → 이번 렌더에서 즉시 "walking"으로 파생
  const isWalkingScene = isWonniConfused || isWonniWalkingToGuide;
  const wonniPhase: WonniPhase =
    wonniPhaseState.sceneId !== scene?.id && isWalkingScene
      ? "walking"
      : wonniPhaseState.phase;

  // 상태가 stale한 경우 동기 업데이트 예약 (무한 루프 방지: 조건 변경 시만)
  if (wonniPhaseState.sceneId !== scene?.id) {
    setWonniPhaseState({ phase: wonniPhase, sceneId: scene?.id });
  }

  const showConfusedWalk = isWonniConfused && wonniPhase === "walking";
  const showWalkToGuide = isWonniWalkingToGuide && wonniPhase === "walking";

  // 워니 이동 구간에만 발소리 SFX 재생
  const isWonniWalking = showConfusedWalk || showWalkToGuide;
  useEffect(() => {
    if (isWonniWalking) {
      playSFX("wonni_run", true, 0.75);
    } else {
      stopSFX("wonni_run");
    }
    return () => {
      stopSFX("wonni_run");
    };
  }, [isWonniWalking, playSFX, stopSFX]);

  // S131 — 편지 X 마킹 등장 시 실패음 재생 (0.5초 지연)
  useEffect(() => {
    if (!showWonniWrongLetterBubble) return;
    const timer = setTimeout(() => {
      playSFX("letter_fail", false, 1.0);
    }, 500);
    return () => clearTimeout(timer);
  }, [showWonniWrongLetterBubble, playSFX]);

  // Discovery handwriting scene 관련 상태 (dev 머지로 들어온 기능)
  const shouldShowDiscoveryResult = discoveryPhase === "result";
  const postOfficeAiVariant: MnistDiscoveryPostOfficeAiVariant =
    scene?.id === "mnist-s137" ? "fail" : "idle";
  // 아이 옆 정지 자세 — 화자가 워니면 talking, 아니면 static
  const inNearGuidePose = isWonniNearGuide && !showWalkToGuide;
  const showNearGuideTalking = inNearGuidePose && isWonniSpeaking;
  const showNearGuideStill = inNearGuidePose && !isWonniSpeaking;

  // S136 우체국 AI 위 "5?" 말풍선 (production 콘텐츠)
  const aiMisreadBubble = showAiMisreadBubble ? (
    <div
      className="mnist-speech-bubble mnist-speech-bubble-left mnist-bubble-anchor-above"
      aria-hidden="true"
    >
      <strong style={{ fontSize: 22, fontWeight: 800 }}>5?</strong>
    </div>
  ) : null;

  // S177 우체국 AI 위 "3!" — 정답 인식 순간
  const ai3Bubble = showAi3Bubble ? (
    <div
      className="mnist-speech-bubble mnist-speech-bubble-center mnist-bubble-anchor-above"
      aria-hidden="true"
    >
      <strong style={{ fontSize: 28, fontWeight: 900 }}>3!</strong>
    </div>
  ) : null;

  // S127 워니 위 — 어지러운 선이 꼬인 낙서 덩어리 (당황/혼란 시각화)
  const wonniDizzyBubble = isWonniConfused ? (
    <div
      className="mnist-speech-bubble mnist-speech-bubble-left mnist-bubble-anchor-above"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 48"
        width="64"
        height="48"
        fill="none"
        stroke="#0f0a07"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {/*
         * 한붓그리기 — 단일 path에 cubic 곡선 24개 체인.
         * 펜 한 번도 떼지 않고 가운데 영역을 24번 가로지르며
         * 자기 자신과 다중 교차해 빽빽한 매듭 형성.
         */}
        <path
          d="M 10 30
             C 4 16, 14 4, 28 6
             C 42 8, 56 12, 50 26
             C 44 40, 22 42, 18 28
             C 14 14, 30 8, 40 18
             C 50 28, 38 38, 28 32
             C 18 26, 16 14, 30 14
             C 44 14, 50 26, 42 32
             C 34 38, 22 32, 28 22
             C 34 12, 46 18, 44 28
             C 42 38, 28 42, 22 36
             C 16 30, 22 22, 32 26
             C 42 30, 38 40, 30 40
             C 36 32, 24 28, 20 22
             C 16 14, 30 6, 40 14
             C 50 22, 50 36, 44 30
             C 38 24, 30 28, 24 28
             C 18 28, 28 14, 32 12
             C 36 10, 50 14, 48 22
             C 46 30, 38 42, 38 36
             C 38 32, 24 38, 18 32
             C 12 26, 22 12, 26 16
             C 32 20, 38 22, 42 24
             C 46 28, 38 38, 32 34
             C 26 30, 28 36, 28 38"
        />
      </svg>
    </div>
  ) : null;

  // S131 워니 위 — "3번 편지가 5번지로" 잘못 간 사례 시각화 (3 봉투 + 빨간 X)
  const wonniWrongLetterBubble = showWonniWrongLetterBubble ? (
    <div
      className="mnist-speech-bubble mnist-speech-bubble-center mnist-bubble-anchor-above"
      aria-hidden="true"
    >
      <svg viewBox="0 0 56 50" width="56" height="50" aria-hidden="true">
        {/* 봉투 본체 — viewBox 정중앙에 배치 (좌우/상하 대칭 여백) */}
        <rect
          x="4"
          y="9"
          width="48"
          height="32"
          rx="2"
          fill="#fff8e6"
          stroke="#3a2618"
          strokeWidth="2"
        />
        {/* 봉투 덮개 V자 */}
        <path
          d="M 4 9 L 28 25 L 52 9"
          fill="none"
          stroke="#3a2618"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* 숫자 3 — 봉투 높이(32)에 맞춰 fontSize 32. X 위로도 보이게. */}
        <text
          x="28"
          y="25"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="32"
          fontWeight="900"
          fill="#3a2618"
        >
          3
        </text>
        {/* 빨간 X — 봉투 밖으로 확장 + 한 획씩 그려지는 애니메이션
         * pathLength="100"으로 길이 정규화 → CSS dasharray 100으로 깔끔하게 제어.
         * 첫 획 → 두 번째 획 순차 진행.
         */}
        <path
          className="mnist-x-stroke mnist-x-stroke-1"
          pathLength="100"
          d="M 1 5 Q 28 25, 55 45"
          fill="none"
          stroke="#d92e2e"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          className="mnist-x-stroke mnist-x-stroke-2"
          pathLength="100"
          d="M 55 5 Q 28 25, 1 45"
          fill="none"
          stroke="#d92e2e"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  ) : null;

  // S143 워니 위 — "어떻게 보여줘야 해?" 묻는 순간 (큰 물음표)
  const wonniQuestionBubble = showWonniQuestionBubble ? (
    <div
      className="mnist-speech-bubble mnist-speech-bubble-center mnist-bubble-anchor-above"
      aria-hidden="true"
    >
      <strong style={{ fontSize: 28, fontWeight: 900 }}>?</strong>
    </div>
  ) : null;

  // S145 아이 위 — "주소엔 3만 있는 게 아니니까…" 0~9 전체 숫자 시각화
  const guideAllDigitsBubble = showGuideAllDigitsBubble ? (
    <div
      className="mnist-speech-bubble mnist-speech-bubble-center mnist-bubble-anchor-above"
      aria-hidden="true"
    >
      <strong style={{ fontSize: 20, fontWeight: 900, letterSpacing: "6px" }}>
        0~9
      </strong>
    </div>
  ) : null;

  // S150 아이 위 — 정답 피드백 (빨간 원 ○). 꼬리는 살짝 왼쪽(40%)
  const guideCorrectBubble = showGuideCorrectBubble ? (
    <div
      className="mnist-speech-bubble mnist-speech-bubble-tail-40 mnist-bubble-anchor-above"
      aria-hidden="true"
    >
      <svg viewBox="0 0 50 50" width="50" height="50" aria-hidden="true">
        <circle
          cx="25"
          cy="25"
          r="18"
          fill="none"
          stroke="#d92e2e"
          strokeWidth="5"
        />
      </svg>
    </div>
  ) : null;

  // S152, S156 아이 위 — 오답 피드백 (빨간 X). 꼬리는 살짝 왼쪽(40%)
  const guideIncorrectBubble = showGuideIncorrectBubble ? (
    <div
      className="mnist-speech-bubble mnist-speech-bubble-tail-40 mnist-bubble-anchor-above"
      aria-hidden="true"
    >
      <svg viewBox="0 0 50 50" width="50" height="50" aria-hidden="true">
        <path
          d="M 8 8 Q 25 25, 42 42 M 42 8 Q 25 25, 8 42"
          fill="none"
          stroke="#d92e2e"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  ) : null;

  // S161, S162, S181, S186 아이 위 — "써보자/써봐" 안내 시 연필 이모지
  const guidePencilBubble = showGuidePencilBubble ? (
    <div
      className="mnist-speech-bubble mnist-speech-bubble-center mnist-bubble-anchor-above"
      aria-hidden="true"
    >
      <span style={{ fontSize: 32, lineHeight: 1 }}>✏️</span>
    </div>
  ) : null;

  // S179 워니 위 — 놀람/감탄 "!!"
  const wonniExclamationBubble = showWonniExclamationBubble ? (
    <div
      className="mnist-speech-bubble mnist-speech-bubble-center mnist-bubble-anchor-above"
      aria-hidden="true"
    >
      <strong style={{ fontSize: 32, fontWeight: 900, color: "#d92e2e" }}>
        !!
      </strong>
    </div>
  ) : null;

  // S183, S188 워니 위 — 정답 인식 (빨간 원)
  const wonniCircleBubble = showWonniCircleBubble ? (
    <div
      className="mnist-speech-bubble mnist-speech-bubble-center mnist-bubble-anchor-above"
      aria-hidden="true"
    >
      <svg viewBox="0 0 50 50" width="50" height="50" aria-hidden="true">
        <circle
          cx="25"
          cy="25"
          r="18"
          fill="none"
          stroke="#d92e2e"
          strokeWidth="5"
        />
      </svg>
    </div>
  ) : null;

  // S184 워니 위 — 오답 (빨간 X)
  const wonniXBubble = showWonniXBubble ? (
    <div
      className="mnist-speech-bubble mnist-speech-bubble-center mnist-bubble-anchor-above"
      aria-hidden="true"
    >
      <svg viewBox="0 0 50 50" width="50" height="50" aria-hidden="true">
        <path
          d="M 8 8 Q 25 25, 42 42 M 42 8 Q 25 25, 8 42"
          fill="none"
          stroke="#d92e2e"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  ) : null;

  return (
    <div
      className={`mnist-stage-wrapper${isMnistIntroOpeningScene ? " mnist-stage-wrapper-intro-opening" : ""}`}
      aria-hidden="true"
    >
      <div className="mnist-stage">
        <MnistSceneBackground
          previewDiscovery={discoveryPhase ?? undefined}
          discoveryResultDigit={
            shouldShowDiscoveryResult ? discoveryResultDigit : null
          }
          discoveryDrawingDataUrl={
            shouldShowDiscoveryResult ? discoveryDrawingDataUrl : null
          }
          discoveryShowAction={discoveryShowAction}
          discoveryPostOfficeAiVariant={postOfficeAiVariant}
          onDiscoveryComplete={onDiscoveryComplete}
        />
        {hideAmbientCharacters ? null : (
          <>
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
                {aiMisreadBubble}
                {ai3Bubble}
              </div>
            ) : (
              <div className="mnist-character mnist-character-ai">
                <img
                  className="mnist-character-image"
                  src={postOfficeBotObj1Src}
                  alt=""
                />
                {aiMisreadBubble}
                {ai3Bubble}
              </div>
            )}
            {showConfusedWalk ? (
              <div
                className="mnist-character mnist-character-wonni mnist-character-wonni-confused"
                onAnimationEnd={(event) => {
                  if (event.animationName === WONNI_CONFUSED_PACE_ANIMATION) {
                    setWonniPhaseState({ phase: "idle", sceneId: scene?.id });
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
                {wonniDizzyBubble}
              </div>
            ) : showWalkToGuide ? (
              <div
                className="mnist-character mnist-character-wonni mnist-character-wonni-walk-to-guide"
                onAnimationEnd={(event) => {
                  if (event.animationName === WONNI_WALK_TO_GUIDE_ANIMATION) {
                    setWonniPhaseState({ phase: "idle", sceneId: scene?.id });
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
            ) : showNearGuideTalking ? (
              <div className="mnist-character mnist-character-wonni mnist-character-wonni-near-guide mnist-character-wonni-talking">
                <img
                  className="mnist-character-frame"
                  src={wonniNearGuideStillSrc}
                  alt=""
                />
                <img
                  className="mnist-character-frame"
                  src={wonniNearGuideGestureSrc}
                  alt=""
                />
                {wonniWrongLetterBubble}
                {wonniQuestionBubble}
                {wonniExclamationBubble}
                {wonniCircleBubble}
                {wonniXBubble}
              </div>
            ) : showNearGuideStill ? (
              <div className="mnist-character mnist-character-wonni mnist-character-wonni-near-guide">
                <img
                  className="mnist-character-image"
                  src={wonniNearGuideStillSrc}
                  alt=""
                />
                {wonniWrongLetterBubble}
                {wonniQuestionBubble}
                {wonniExclamationBubble}
                {wonniCircleBubble}
                {wonniXBubble}
              </div>
            ) : isWonniConfused ? (
              <div className="mnist-character mnist-character-wonni">
                <img
                  className="mnist-character-image"
                  src={wonniConfusedStopSrc}
                  alt=""
                />
                {wonniDizzyBubble}
              </div>
            ) : (
              <div className="mnist-character mnist-character-wonni">
                <img
                  className="mnist-character-image"
                  src={wonniIdleSrc}
                  alt=""
                />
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
                  <img
                    className="mnist-character-frame"
                    src={aiIdleSrc}
                    alt=""
                  />
                  <img
                    className="mnist-character-frame"
                    src={aiIdle7Src}
                    alt=""
                  />
                </>
              ) : (
                <img className="mnist-character-image" src={aiIdleSrc} alt="" />
              )}
              {guideAllDigitsBubble}
              {guideCorrectBubble}
              {guideIncorrectBubble}
              {guidePencilBubble}
            </div>
            <div className="mnist-character mnist-character-player">
              <img
                className="mnist-character-image"
                src={playerAssets.idlePortrait}
                alt=""
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
