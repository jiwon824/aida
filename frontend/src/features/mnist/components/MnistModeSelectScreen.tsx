import { useState } from "react";

import type { MnistTrainingStateResponse } from "@/api/mnist";
import mnistPostOfficeBackgroundSrc from "@/assets/images/story/mnist/story-mnist-post-office-background.webp";
import titleFrameSrc from "@/assets/images/story/rag/rag-2/title_frame.webp";
import aiIdleSrc from "@/assets/sprites/characters/ai/ai-idle-1.webp";

type MnistModeSelectScreenProps = {
  tutorialCompleted: boolean;
  trainingState: MnistTrainingStateResponse | null;
  isTrainingStateLoading: boolean;
  onStartTutorial: () => void;
  onRestartTutorial: () => void;
  onStartChallenge: () => void;
  onLockedChallenge: () => void;
  onStartGame: () => void;
  onLockedGame: () => void;
};

function formatAccuracy(accuracy: number | null | undefined) {
  if (accuracy === null || accuracy === undefined) {
    return "-";
  }

  return `${(accuracy * 100).toFixed(1)}%`;
}

type MnistModeIntroCardId = "intro" | "collect" | "challenge" | "speed";

export default function MnistModeSelectScreen({
  tutorialCompleted,
  trainingState,
  isTrainingStateLoading,
  onStartTutorial,
  onRestartTutorial,
  onStartChallenge,
  onLockedChallenge,
  onStartGame,
  onLockedGame,
}: MnistModeSelectScreenProps) {
  const challengeLocked = !tutorialCompleted;
  const gameLocked = !tutorialCompleted;
  const [activeCard, setActiveCard] = useState<MnistModeIntroCardId>("intro");
  const challengeStatus = isTrainingStateLoading
    ? "기록을 확인하는 중이야."
    : trainingState?.imageCount
      ? `지금까지 숫자 카드 ${trainingState.imageCount}장을 모았고, 최고 기록은 ${formatAccuracy(trainingState.bestAccuracy)}야.`
      : "숫자 카드 배달을 한 번 마치면 더 높은 기록에 도전할 수 있어.";
  const guideMessage = {
    intro: "우체국에서는 손글씨 숫자 카드를 모아 숫자를 읽는 AI를 훈련해요.",
    collect:
      "손글씨 숫자 카드를 모아 우체국 AI를 학습시켜보자. 다양한 숫자 예시가 모이면 AI가 숫자를 익히는 데 도움이 돼.",
    challenge: challengeLocked
      ? "숫자 카드를 계속 모아 다시 학습하고, AI 배달 실력을 확인해보자. 카드 모으기를 마치면 열려."
      : `더 많은 숫자 카드를 모아 다시 학습하고, 최고 기록을 올려보자. AI가 숫자 우편물을 얼마나 정확히 배달하는지 확인해보자. ${challengeStatus}`,
    speed:
      "쏟아지는 숫자 우편물을 빠르게 읽고 손글씨로 답해보자. 제한 시간 안에 얼마나 많이 분류하는지 확인할 수 있어.",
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
            onClick={tutorialCompleted ? onRestartTutorial : onStartTutorial}
          >
            <div className="mnist-mode-card-back" aria-hidden="true" />
            <div className="mnist-mode-card-front">
              <span className="mnist-mode-sample-row" aria-hidden="true">
                <span>0</span>
                <span>3</span>
                <span>5</span>
                <span>8</span>
              </span>
              <strong>숫자 카드 모으기</strong>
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
              <strong>AI 배달 실력 확인</strong>
            </div>
          </button>

          <button
            type="button"
            className="mnist-mode-card locked"
            onFocus={() => setActiveCard("speed")}
            onMouseEnter={() => setActiveCard("speed")}
            onClick={onLockedChallenge}
            aria-disabled="true"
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

          <button
            type="button"
            className={`mnist-mode-card${gameLocked ? " locked" : ""}`}
            onClick={gameLocked ? onLockedGame : onStartGame}
            aria-disabled={gameLocked}
          >
            <span className="mnist-mode-tag">게임 모드</span>
            <strong>
              {gameLocked ? "아직 열리지 않았어요" : "산성비 게임 즐기기"}
            </strong>
            <p>
              {gameLocked
                ? "처음 배우기를 끝내면 산성비 게임으로 내 AI를 시험해 볼 수 있어요."
                : "하늘에서 떨어지는 숫자를 손글씨로 그려서 내가 학습시킨 AI가 인식하면 비가 사라져요."}
            </p>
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
