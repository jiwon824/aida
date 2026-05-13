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

export default function MnistModeSelectScreen({
  tutorialCompleted: _tutorialCompleted,
  mnistStoryCompleted,
  trainingState,
  isTrainingStateLoading,
  onStartTutorial,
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
    ? "먼저 우체국 스토리를 끝내면, 모은 카드로 AI 배달 실력을 확인해 볼 수 있어."
    : `숫자 카드를 ${REQUIRED_CARD_COUNT}장 모으면 열려. 지금까지 ${collectedCardCount}장 모았어.`;
  const challengeReadyMessage = isTrainingStateLoading
    ? "기록을 확인하는 중이야."
    : hasAccuracyRecord
      ? `숫자 카드 ${collectedCardCount}장으로 한 번 더 학습해서 최고 기록 ${formatAccuracy(trainingState?.bestAccuracy)}을 넘어보자!`
      : "아직 정확도 기록이 없어. 한 번 학습시켜서 네 AI 실력을 확인해보자!";

  const guideMessage = {
    intro: "우체국에서는 손글씨 숫자 카드를 모아 숫자를 읽는 AI를 훈련해요.",
    collect:
      "여기로 들어가면 모아둔 손글씨 카드를 모두 비우고 처음부터 다시 모아. 새 마음으로 우체국 AI를 길러보자.",
    challenge: challengeLocked ? challengeLockReason : challengeReadyMessage,
    game: gameLocked
      ? "AI 배달 실력 확인을 한 번 끝내면 산성비 게임에 도전할 수 있어."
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
        aria-label="MNIST 숫자 학습소 시작 선택"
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
