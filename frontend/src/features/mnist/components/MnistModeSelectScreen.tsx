import { useState } from "react";

import type { MnistTrainingStateResponse } from "@/api/mnist";
import mnistPostOfficeBackgroundSrc from "@/assets/images/story/mnist/story-mnist-post-office-background.webp";
import titleFrameSrc from "@/assets/images/story/rag/rag-2/title_frame.webp";
import aiIdleSrc from "@/assets/sprites/characters/ai/ai-idle-1.webp";

type MnistModeSelectScreenProps = {
  tutorialCompleted: boolean;
  mnistStoryCompleted: boolean;
  trainingState: MnistTrainingStateResponse | null;
  isTrainingStateLoading: boolean;
  onStartTutorial: () => void;
  onRestartTutorial: () => void;
  onStartChallenge: () => void;
  onLockedChallenge: () => void;
  onStartGame: () => void;
  onLockedGame: () => void;
};

const REQUIRED_CARD_COUNT = 30;

function formatAccuracy(accuracy: number | null | undefined) {
  if (accuracy === null || accuracy === undefined) {
    return "-";
  }

  return `${(accuracy * 100).toFixed(1)}%`;
}

type MnistModeIntroCardId = "intro" | "collect" | "challenge" | "game";

const modeGuideTabs: Array<{ id: Exclude<MnistModeIntroCardId, "intro">; label: string }> = [
  { id: "collect", label: "고치기 설명" },
  { id: "challenge", label: "학습시키기 설명" },
  { id: "game", label: "게임 설명" },
];

export default function MnistModeSelectScreen({
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  tutorialCompleted: _tutorialCompleted,
  mnistStoryCompleted,
  trainingState,
  isTrainingStateLoading,
  onStartTutorial,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onRestartTutorial: _onRestartTutorial,
  onStartChallenge,
  onLockedChallenge,
  onStartGame,
  onLockedGame,
}: MnistModeSelectScreenProps) {
  const collectedCardCount = trainingState?.imageCount ?? 0;
  const hasEnoughCards = collectedCardCount >= REQUIRED_CARD_COUNT;
  const challengeLocked = !mnistStoryCompleted || !hasEnoughCards;
  const hasAccuracyRecord =
    trainingState?.bestAccuracy !== null && trainingState?.bestAccuracy !== undefined;
  const gameLocked = !hasAccuracyRecord;
  const [activeCard, setActiveCard] = useState<MnistModeIntroCardId>("intro");

  const challengeLockReason = !mnistStoryCompleted
    ? "먼저 우체국 스토리를 끝내면, 모은 손글씨 카드로 AI를 학습시켜 볼 수 있어."
    : `손글씨 카드를 ${REQUIRED_CARD_COUNT}장 모으면 AI 학습시키기가 열려. 지금까지 ${collectedCardCount}장 모았어.`;
  const challengeReadyMessage = isTrainingStateLoading
    ? "기록을 확인하는 중이야."
    : hasAccuracyRecord
      ? `손글씨 카드 ${collectedCardCount}장으로 AI를 다시 학습시키고, 최고 기록 ${formatAccuracy(trainingState?.bestAccuracy)}을 넘어보자!`
      : "모은 손글씨 카드로 AI를 다시 학습시키고, 더 잘 읽는지 확인해.";

  const guideMessage = {
    intro: "우체국 AI를 고치거나 학습시켜 손글씨 숫자를 더 잘 읽게 해.",
    collect:
      "손글씨 카드를 다시 모아 AI가 헷갈리는 숫자를 고쳐. 기존 카드는 비우고 처음부터 시작해.",
    challenge: challengeLocked ? challengeLockReason : challengeReadyMessage,
    game: gameLocked
      ? "AI 학습시키기를 한 번 끝내면 산성비 게임에 도전할 수 있어."
      : "하늘에서 떨어지는 숫자를 손글씨로 그려서 내가 학습시킨 AI가 인식하면 비가 사라져.",
  }[activeCard];

  return (
    <div
      className="mnist-mode-intro"
      style={{ backgroundImage: `url(${mnistPostOfficeBackgroundSrc})` }}
    >
      <div className="mnist-mode-intro-dim" aria-hidden="true" />

      <div
        className="mnist-mode-panel"
        aria-label="숫자 우체국 시작 선택"
      >
        <img
          className="mnist-mode-title-frame"
          src={titleFrameSrc}
          alt=""
          aria-hidden="true"
        />

        <div
          className="mnist-mode-head"
          tabIndex={0}
          onFocus={() => setActiveCard("intro")}
          onMouseEnter={() => setActiveCard("intro")}
        >
          <h2>우체국 숫자 학습소</h2>
        </div>

        <div
          className="mnist-mode-grid"
          onMouseLeave={() => setActiveCard("intro")}
        >
          <button
            type="button"
            className="mnist-mode-card primary"
            onFocus={() => setActiveCard("collect")}
            onMouseEnter={() => setActiveCard("collect")}
            onClick={onStartTutorial}
          >
            <div className="mnist-mode-card-back" aria-hidden="true" />
            <div className="mnist-mode-card-front">
              <span className="mnist-mode-sample-row" aria-hidden="true">
                <span>0</span>
                <span>3</span>
                <span>5</span>
                <span>8</span>
              </span>
              <strong className="mnist-mode-card-title">
                <span>우체국 AI</span>
                <span>고치기</span>
              </strong>
            </div>
          </button>

          <button
            type="button"
            className={`mnist-mode-card${challengeLocked ? " locked" : ""}`}
            onFocus={() => setActiveCard("challenge")}
            onMouseEnter={() => setActiveCard("challenge")}
            onClick={challengeLocked ? onLockedChallenge : onStartChallenge}
            aria-disabled={challengeLocked}
          >
            <div className="mnist-mode-card-back" aria-hidden="true" />
            <div className="mnist-mode-card-front">
              <span className="mnist-mode-sample-row" aria-hidden="true">
                <span>7</span>
                <span>2</span>
                <span>9</span>
                <span>4</span>
              </span>
              <strong className="mnist-mode-card-title">
                <span>우체국 AI</span>
                <span>학습시키기</span>
              </strong>
            </div>
          </button>

          <button
            type="button"
            className={`mnist-mode-card${gameLocked ? " locked" : ""}`}
            onFocus={() => setActiveCard("game")}
            onMouseEnter={() => setActiveCard("game")}
            onClick={gameLocked ? onLockedGame : onStartGame}
            aria-disabled={gameLocked}
          >
            <div className="mnist-mode-card-back" aria-hidden="true" />
            <div className="mnist-mode-card-front">
              <span className="mnist-mode-sample-row" aria-hidden="true">
                <span>1</span>
                <span>6</span>
                <span>2</span>
                <span>9</span>
              </span>
              <strong>쏟아지는 숫자 우편물</strong>
            </div>
          </button>
        </div>

        <div className="mnist-mode-guide-tabs" aria-label="설명 보기">
          {modeGuideTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={activeCard === tab.id ? "is-active" : undefined}
              aria-pressed={activeCard === tab.id}
              onClick={() => setActiveCard(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <aside className="mnist-mode-guide" aria-live="polite">
          <img src={aiIdleSrc} alt="" aria-hidden="true" />
          <div className="mnist-mode-guide-bubble">
            <strong>아이</strong>
            <p>{guideMessage}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
