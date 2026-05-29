/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
import "@/features/story/mnist/story-mnist.css";
import "./mnist.css";

import {
  type CSSProperties,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import confetti from "canvas-confetti";

import { fetchLearningScenarioProgress } from "@/api/learningScenarios";
import {
  fetchMnistTrainingState,
  resetMnistTrainingState,
  type MnistTrainingStateResponse,
} from "@/api/mnist";
import type { LearningScenarioProgress } from "@/features/story/utils/storyProgress";
import MnistChallengeResultScreen from "@/features/mnist/components/MnistChallengeResultScreen";
import MnistCollectScreen from "@/features/mnist/components/MnistCollectScreen";
import MnistCompareScreen from "@/features/mnist/components/MnistCompareScreen";
import MnistDrawPanel from "@/features/mnist/components/MnistDrawPanel";
import MnistGameScreen from "@/features/mnist/components/MnistGameScreen";
import MnistInsightScreen from "@/features/mnist/components/MnistInsightScreen";
import MnistModeSelectScreen from "@/features/mnist/components/MnistModeSelectScreen";
import MnistResultPanel from "@/features/mnist/components/MnistResultPanel";
import MnistStageIndicator from "@/features/mnist/components/MnistStageIndicator";
import MnistStoryExperience from "@/features/mnist/components/MnistStoryExperience";
import MnistStoryTestPad, {
  type MnistStoryTestPadHandle,
} from "@/features/mnist/components/MnistStoryTestPad";
import MnistTrainScreen from "@/features/mnist/components/MnistTrainScreen";
import { useMnistPredict } from "@/features/mnist/hooks/useMnistPredict";
import { createLocalStorageMnistStorage } from "@/features/mnist/storage/localStorageMnistStorage";
import {
  CHALLENGE_STAGE_ORDER,
  STAGE_ORDER,
  type MnistMode,
  type MnistSample,
  type MnistStageId,
  type MnistTrainRun,
  type MnistTrainSummary,
} from "@/features/mnist/types";
import {
  createInitialMnistStoryExperienceState,
  getMnistStoryExperienceCharacterReaction,
  type MnistStoryExperienceCharacterReaction,
  type MnistStoryExperienceState,
} from "@/features/mnist/utils/mnistStoryExperience";
import { predictMnist } from "@/features/mnist/utils/mnistModel";
import { trainDenseHead } from "@/features/mnist/utils/mnistTraining";
import MnistDiscoveryHandwritingScene from "@/features/story/mnist/components/MnistDiscoveryHandwritingScene";
import postofficeBotSrc from "@/assets/images/story/mnist/postoffice_bot.webp";
import mnistPostOfficeBackgroundSrc from "@/assets/images/story/mnist/story-mnist-post-office-background.webp";
import guideChildPointLeftSrc from "@/assets/sprites/common/guide-child-point-left.webp";
import aiIdleSrc from "@/assets/sprites/characters/ai/ai-idle-1.webp";
import wonniConfusedStopSrc from "@/assets/sprites/characters/wonni/wonni-confused-stop.webp";
import wonniIdleSrc from "@/assets/sprites/characters/wonni/wonni-idle-1.webp";
import wonniJumpSrc from "@/assets/sprites/characters/wonni/wonni-jump-1.webp";
import postOfficeBotPixelFail1Src from "@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_fail_1.webp";
import postOfficeBotPixelFail2Src from "@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_fail_2.webp";
import postOfficeBotPixelFail3Src from "@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_fail_3.webp";
import postOfficeBotPixelFail4Src from "@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_fail_4.webp";
import postOfficeBotPixelIdle1Src from "@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_idle_1.webp";
import postOfficeBotPixelIdle2Src from "@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_idle_2.webp";
import postOfficeBotPixelIdle3Src from "@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_idle_3.webp";
import postOfficeBotPixelIdle4Src from "@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_idle_4.webp";
import postOfficeBotPixelSuccess1Src from "@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_success_1.webp";
import postOfficeBotPixelSuccess2Src from "@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_success_2.webp";
import postOfficeBotPixelSuccess3Src from "@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_success_3.webp";
import postOfficeBotPixelSuccess4Src from "@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_success_4.webp";
import postOfficeBotPixelScan1Src from "@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_scan_1.webp";
import postOfficeBotPixelScan2Src from "@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_scan_2.webp";
import postOfficeBotPixelScan3Src from "@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_scan_3.webp";
import postOfficeBotPixelScan4Src from "@/assets/sprites/characters/bot/mnist/postoffice_bot_pixel_scan_4.webp";
import { getPlayerCharacterAssets } from "@/features/story/utils/playerCharacterAssets";
import { useAuth } from "@/hooks/useAuth";

const guideSteps = [
  "마우스나 손가락으로 숫자를 그려보세요.",
  "다시 쓰기로 지운 뒤 다시 입력할 수 있어요.",
  "그림을 완성한 뒤 예측하기를 누르면 결과가 표시됩니다.",
];

const postOfficeBotScanFrames = [
  postOfficeBotPixelScan1Src,
  postOfficeBotPixelScan2Src,
  postOfficeBotPixelScan3Src,
  postOfficeBotPixelScan4Src,
];

const postOfficeBotFailFrames = [
  postOfficeBotPixelFail1Src,
  postOfficeBotPixelFail2Src,
  postOfficeBotPixelFail3Src,
  postOfficeBotPixelFail4Src,
];

const postOfficeBotIdleFrames = [
  postOfficeBotPixelIdle1Src,
  postOfficeBotPixelIdle2Src,
  postOfficeBotPixelIdle3Src,
  postOfficeBotPixelIdle4Src,
];

const postOfficeBotSuccessFrames = [
  postOfficeBotPixelSuccess1Src,
  postOfficeBotPixelSuccess2Src,
  postOfficeBotPixelSuccess3Src,
  postOfficeBotPixelSuccess4Src,
];

const MNIST_COLLECTION_REACTION_IMAGES = {
  아이: aiIdleSrc,
  워니: wonniJumpSrc,
  "우체국 AI": postofficeBotSrc,
} as const;

const MNIST_ZERO_COLLECTION_REACTION_MESSAGES = [
  "첫 번째 숫자 0부터 손글씨 카드를 모아볼게.",
  "같은 0이어도 사람마다 모양이 조금씩 달라.",
  "여러 모양을 보여주면 AI가 0의 공통점을 더 잘 배워.",
] as const;

function getMnistReadyCheerCharacters(playerImageSrc: string) {
  return [
  {
    id: "child",
    imageSrc: aiIdleSrc,
    message: "30장을 다 모았어!",
  },
  {
    id: "wonni",
    imageSrc: wonniJumpSrc,
    message: "손글씨 카드가 가득해!",
  },
  {
    id: "player",
    imageSrc: playerImageSrc,
    message: "이제 학습 시작!",
  },
  ] as const;
}

const MIN_BASELINE_TEST_ANALYSIS_MS = 3400;
const MIN_BASELINE_TEST_COUNT = 2;
const CHALLENGE_TUTORIAL_SEEN_KEY_PREFIX = "aida_mnist_challenge_tutorial_seen";

function wait(ms: number) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function waitForNextPaint() {
  return new Promise<void>((resolve) => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => resolve());
    });
  });
}

function fireMnistReadyConfetti() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const colors = ["#f6c65b", "#f18aa7", "#7fc9ff", "#95dd7c", "#c99bff"];
  const end = Date.now() + 2000;

  // 컨페티와 함께 팡파르 효과음 재생
  const fanfareSfx = new Audio(`/assets/audio/sfx_mnist_fanfare.mp3?v=${Date.now()}`);
  fanfareSfx.volume = 0.7;
  fanfareSfx.play().catch(() => {});

  function frame() {
    confetti({
      particleCount: 7,
      angle: 58,
      spread: 72,
      startVelocity: 48,
      scalar: 1.35,
      origin: { x: 0.12, y: 0.78 },
      colors,
    });
    confetti({
      particleCount: 7,
      angle: 122,
      spread: 72,
      startVelocity: 48,
      scalar: 1.35,
      origin: { x: 0.58, y: 0.78 },
      colors,
    });

    if (Date.now() < end) requestAnimationFrame(frame);
  }

  frame();
}

function createTrainRunId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `mnist-train-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function countSamplesByDigit(samples: MnistSample[]) {
  return Array.from(
    { length: 10 },
    (_, digit) => samples.filter((sample) => sample.label === digit).length,
  );
}

function getBestRun(runs: MnistTrainRun[]) {
  return (
    runs
      .filter((run) => run.accuracy !== null)
      .sort((left, right) => (right.accuracy ?? 0) - (left.accuracy ?? 0))[0] ??
    null
  );
}

function getHigherAccuracy(
  left: number | null | undefined,
  right: number | null | undefined,
) {
  if (left === null || left === undefined) return right ?? null;
  if (right === null || right === undefined) return left;
  return Math.max(left, right);
}

function createMnistStoryTrainingInitialState(): MnistStoryExperienceState {
  const initialState = createInitialMnistStoryExperienceState();

  return {
    ...initialState,
    step: "ready-to-train",
    targetDigit: 9,
    collectedCount: initialState.requiredCount,
    currentDigitIndex: 9,
    predictedDigit: null,
    testIndex: 0,
  };
}

function renderMnistStoryTrainingGuideReaction(
  reaction: MnistStoryExperienceCharacterReaction | null,
  isPredicting: boolean,
  state: MnistStoryExperienceState,
) {
  const isFocusedTestReaction =
    reaction !== null &&
    (state.step === "test-draw" || state.step === "test-result");

  if (!reaction || !isFocusedTestReaction) return null;

  if (isPredicting || reaction.speaker === "우체국 AI") {
    const showFail =
      !isPredicting &&
      state.step === "test-result" &&
      state.predictedDigit !== null &&
      state.predictedDigit !== state.targetDigit;
    const spriteState = isPredicting
      ? "is-scanning"
      : showFail
        ? "is-fail"
        : "is-idle";
    const spriteFrames = isPredicting
      ? postOfficeBotScanFrames
      : showFail
        ? postOfficeBotFailFrames
        : postOfficeBotIdleFrames;

    return (
      <div className="mnist-story-guide-reaction" aria-hidden="true">
        <div className="mnist-story-postoffice-ai">
          <div
            className={["mnist-story-postoffice-sprite", spriteState].join(" ")}
          >
            {spriteFrames.map((source, index) => (
              <img
                key={source}
                className={`mnist-story-postoffice-sprite-frame frame-${index + 1}`}
                src={source}
                alt=""
                aria-hidden="true"
              />
            ))}
          </div>
          <div
            className={[
              "mnist-speech-bubble",
              "mnist-speech-bubble-left",
              "mnist-story-postoffice-bubble",
              isPredicting ? "is-scanning" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {isPredicting
              ? "AI가 손글씨를 읽는 중이야."
              : `AI는 ${state.predictedDigit ?? state.targetDigit}로 읽었어.`}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mnist-story-guide-reaction" aria-hidden="true">
      <img src={guideChildPointLeftSrc} alt="" />
      <div className="mnist-speech-bubble mnist-speech-bubble-left mnist-story-guide-reaction-bubble">
        {reaction.message}
      </div>
    </div>
  );
}

const MNIST_STORY_PRELUDE_DIALOGUES = [
  "우체국 AI가 일부러 틀리는 건 아니야. 아직 워니 손글씨 예시를 충분히 보지 못해서 헷갈리는 거야.",
  "우리가 숫자 카드를 더 모아주면, AI가 다양한 손글씨 모양을 보고 다시 배울 수 있어.",
  "먼저 네 손글씨도 어떻게 읽는지 테스트해보자.",
];

const MNIST_STORY_UPGRADE_PRELUDE_DIALOGUES = [
  "아직 AI가 숫자를 완벽하게 잘 맞히지는 못해.",
  "업그레이드하기를 누르면 손글씨 카드를 더 모아서 AI를 한 번 더 학습시킬 수 있어.",
  "지금은 여기서 멈추고 숫자 우체국으로 돌아갈 수도 있어.",
];

const MNIST_BASELINE_EXPLANATION_DIALOGUES = [
  "방금 본 AI는 아직 숫자를 많이 배운 상태가 아니야. 그래서 가끔 맞히기도 하지만, 조금 다른 글씨를 보면 쉽게 헷갈릴 수 있어.",
  "우리가 여러 숫자 예시를 보여주면, AI는 어떤 모양이 어떤 숫자인지 점점 더 잘 배우게 돼.",
];

const MNIST_CHALLENGE_PRELUDE_DIALOGUES = [
  "이번엔 AI에게 카드를 더 모아 한 번 더 학습시켜볼 거야. 어떤 카드를 모아야 잘 배울까?",
  "0부터 9까지 다양한 숫자를 골고루 모으는 게 중요해. 한 숫자만 많으면 AI가 다른 숫자에서 헷갈리거든.",
  "같은 숫자라도 다양한 모양으로 써보자. 크게, 작게, 각지게, 둥글게 — 여러 글씨체를 보여주면 좋아.",
  "다양한 카드가 많이 쌓일수록 AI가 어떤 손글씨도 잘 알아볼 거야. 자, 시작해볼까!",
];

function MnistStoryTypewriterText({
  text,
  className,
  speed = 42,
  completeDelay = 260,
  onComplete,
}: {
  text: string;
  className?: string;
  speed?: number;
  completeDelay?: number;
  onComplete?: () => void;
}) {
  const [displayedText, setDisplayedText] = useState(() =>
    typeof window === "undefined" ? text : "",
  );
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      setDisplayedText(text);
      const completeTimer = window.setTimeout(
        () => onCompleteRef.current?.(),
        completeDelay,
      );
      return () => window.clearTimeout(completeTimer);
    }

    setDisplayedText("");

    let index = 0;
    let completeTimer: number | undefined;

    const timer = window.setInterval(() => {
      index += 1;
      setDisplayedText(text.slice(0, index));

      if (index >= text.length) {
        window.clearInterval(timer);
        completeTimer = window.setTimeout(
          () => onCompleteRef.current?.(),
          completeDelay,
        );
      }
    }, speed);

    return () => {
      window.clearInterval(timer);
      if (completeTimer) window.clearTimeout(completeTimer);
    };
  }, [completeDelay, speed, text]);

  return (
    <p className={className} aria-live="polite">
      {displayedText}
      {displayedText.length < text.length && (
        <span className="mnist-story-prelude-caret" aria-hidden="true">
          |
        </span>
      )}
    </p>
  );
}

function MnistStoryPreludeScreen({ onStartTest }: { onStartTest: () => void }) {
  const [preludeDialogueIndex, setPreludeDialogueIndex] = useState(0);
  const [isDialogueComplete, setIsDialogueComplete] = useState(false);
  const isLastDialogue =
    preludeDialogueIndex === MNIST_STORY_PRELUDE_DIALOGUES.length - 1;
  const currentDialogue = MNIST_STORY_PRELUDE_DIALOGUES[preludeDialogueIndex];

  const handleAdvanceDialogue = () => {
    if (!isDialogueComplete) return;
    if (isLastDialogue) {
      onStartTest();
      return;
    }

    setIsDialogueComplete(false);
    setPreludeDialogueIndex((currentIndex) => currentIndex + 1);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Space" || event.repeat) return;

      event.preventDefault();
      handleAdvanceDialogue();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleAdvanceDialogue]);

  return (
    <div
      className="mnist-story-prelude-scene"
      aria-label="우체국 AI 손글씨 이야기"
    >
      <div className="mnist-story-prelude-cast" aria-hidden="true">
        <div className="mnist-story-prelude-character wonni">
          <div className="mnist-speech-bubble mnist-story-prelude-mini-bubble">
            또 5라고 했어!
          </div>
          <img src={wonniConfusedStopSrc} alt="" />
        </div>

        <div className="mnist-story-prelude-demo">
          <div className="mnist-story-prelude-letter">
            <span>3</span>
          </div>
          <div className="mnist-story-prelude-misread">5?</div>
        </div>

        <div className="mnist-story-prelude-character robot">
          <div className="mnist-story-postoffice-sprite is-fail">
            {postOfficeBotFailFrames.map((source, index) => (
              <img
                key={source}
                className={`mnist-story-postoffice-sprite-frame frame-${index + 1}`}
                src={source}
                alt=""
              />
            ))}
          </div>
        </div>
      </div>

      <aside
        className="mnist-story-prelude-dialogue"
        aria-label="아이의 우체국 AI 안내"
      >
        <button
          type="button"
          className="mnist-story-prelude-skip"
          onClick={onStartTest}
        >
          건너뛰기
        </button>
        <img
          className="mnist-story-prelude-guide"
          src={aiIdleSrc}
          alt=""
          aria-hidden="true"
        />
        <div className="mnist-story-prelude-copy">
          <strong>아이</strong>
          <MnistStoryTypewriterText
            key={currentDialogue}
            className="mnist-story-prelude-typewriter"
            text={currentDialogue}
            onComplete={() => setIsDialogueComplete(true)}
          />
        </div>
        <button
          type="button"
          className="mnist-story-action"
          disabled={!isDialogueComplete}
          onClick={handleAdvanceDialogue}
        >
          {isLastDialogue ? "테스트해보기" : "다음"}
        </button>
      </aside>
    </div>
  );
}

function MnistStoryUpgradePreludeScreen({
  onUpgrade,
  onHome,
}: {
  onUpgrade: () => void;
  onHome: () => void;
}) {
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [isDialogueComplete, setIsDialogueComplete] = useState(false);
  const isLastDialogue =
    dialogueIndex === MNIST_STORY_UPGRADE_PRELUDE_DIALOGUES.length - 1;
  const currentDialogue = MNIST_STORY_UPGRADE_PRELUDE_DIALOGUES[dialogueIndex];

  const handleAdvanceDialogue = () => {
    if (!isDialogueComplete) return;
    if (isLastDialogue) return;

    setIsDialogueComplete(false);
    setDialogueIndex((currentIndex) => currentIndex + 1);
  };

  return (
    <div
      className="mnist-story-prelude-scene mnist-story-upgrade-prelude-scene"
      aria-label="MNIST AI 업그레이드 안내"
    >
      <div className="mnist-story-prelude-cast" aria-hidden="true">
        <div className="mnist-story-prelude-character wonni">
          <div className="mnist-speech-bubble mnist-story-prelude-mini-bubble">
            더 잘하게 만들 수 있어!
          </div>
          <img src={wonniIdleSrc} alt="" />
        </div>

        <div className="mnist-story-prelude-demo">
          <div className="mnist-story-prelude-letter">
            <span>?</span>
          </div>
          <div className="mnist-story-prelude-misread">AI?</div>
        </div>

        <div className="mnist-story-prelude-character robot">
          <div className="mnist-story-postoffice-sprite is-fail">
            {postOfficeBotFailFrames.map((source, index) => (
              <img
                key={source}
                className={`mnist-story-postoffice-sprite-frame frame-${index + 1}`}
                src={source}
                alt=""
              />
            ))}
          </div>
        </div>
      </div>

      <aside
        className="mnist-story-prelude-dialogue"
        aria-label="AI 업그레이드 선택 안내"
      >
        <img
          className="mnist-story-prelude-guide"
          src={aiIdleSrc}
          alt=""
          aria-hidden="true"
        />
        <div className="mnist-story-prelude-copy">
          <strong>아이</strong>
          <MnistStoryTypewriterText
            key={currentDialogue}
            className="mnist-story-prelude-typewriter"
            text={currentDialogue}
            onComplete={() => setIsDialogueComplete(true)}
          />
        </div>
        <div className="mnist-story-upgrade-actions">
          {!isLastDialogue ? (
            <button
              type="button"
              className="mnist-story-action"
              disabled={!isDialogueComplete}
              onClick={handleAdvanceDialogue}
            >
              다음
            </button>
          ) : (
            <>
              <button
                type="button"
                className="mnist-story-action"
                disabled={!isDialogueComplete}
                onClick={onUpgrade}
              >
                업그레이드하기
              </button>
              <button
                type="button"
                className="mnist-story-action mnist-story-action-secondary"
                disabled={!isDialogueComplete}
                onClick={onHome}
              >
                숫자 우체국으로 돌아가기
              </button>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}

function MnistChallengePreludeScreen({ onStart }: { onStart: () => void }) {
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [isDialogueComplete, setIsDialogueComplete] = useState(false);
  const isLastDialogue =
    dialogueIndex === MNIST_CHALLENGE_PRELUDE_DIALOGUES.length - 1;
  const currentDialogue = MNIST_CHALLENGE_PRELUDE_DIALOGUES[dialogueIndex];

  const handleAdvanceDialogue = () => {
    if (!isDialogueComplete) return;
    if (isLastDialogue) {
      onStart();
      return;
    }
    setIsDialogueComplete(false);
    setDialogueIndex((currentIndex) => currentIndex + 1);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Space" || event.repeat) return;
      event.preventDefault();
      handleAdvanceDialogue();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleAdvanceDialogue]);

  return (
    <div
      className="mnist-story-prelude-scene mnist-challenge-prelude-scene"
      aria-label="AI 배달 실력 확인 시작 안내"
    >
      <aside
        className="mnist-story-prelude-dialogue"
        aria-label="아이의 챌린지 시작 안내"
      >
        <button
          type="button"
          className="mnist-story-prelude-skip"
          onClick={onStart}
        >
          건너뛰기
        </button>
        <img
          className="mnist-story-prelude-guide"
          src={aiIdleSrc}
          alt=""
          aria-hidden="true"
        />
        <div className="mnist-story-prelude-copy">
          <strong>아이</strong>
          <MnistStoryTypewriterText
            key={currentDialogue}
            className="mnist-story-prelude-typewriter"
            text={currentDialogue}
            onComplete={() => setIsDialogueComplete(true)}
          />
        </div>
        <button
          type="button"
          className="mnist-story-action"
          disabled={!isDialogueComplete}
          onClick={handleAdvanceDialogue}
        >
          {isLastDialogue ? "시작" : "다음"}
        </button>
      </aside>
    </div>
  );
}

function MnistBaselineExplanationScreen({ onNext }: { onNext: () => void }) {
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [isDialogueComplete, setIsDialogueComplete] = useState(false);
  const isLastDialogue =
    dialogueIndex === MNIST_BASELINE_EXPLANATION_DIALOGUES.length - 1;
  const currentDialogue = MNIST_BASELINE_EXPLANATION_DIALOGUES[dialogueIndex];

  const handleAdvanceDialogue = () => {
    if (!isDialogueComplete) return;
    if (isLastDialogue) {
      onNext();
      return;
    }

    setIsDialogueComplete(false);
    setDialogueIndex((currentIndex) => currentIndex + 1);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Space" || event.repeat) return;

      event.preventDefault();
      handleAdvanceDialogue();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleAdvanceDialogue]);

  return (
    <div
      className="mnist-baseline-explanation-scene"
      aria-label="AI 손글씨 테스트 결과 설명"
    >
      <div className="mnist-baseline-explanation-robots" aria-hidden="true">
        <div className="mnist-baseline-explanation-robot-card">
          <div className="mnist-baseline-explanation-label is-success">
            맞힐 때도 있어
          </div>
          <div className="mnist-story-postoffice-sprite mnist-baseline-explanation-robot is-success">
            {postOfficeBotSuccessFrames.map((source, index) => (
              <img
                key={source}
                className={`mnist-story-postoffice-sprite-frame frame-${index + 1}`}
                src={source}
                alt=""
              />
            ))}
          </div>
        </div>

        <div className="mnist-baseline-explanation-robot-card">
          <div className="mnist-baseline-explanation-label is-fail">
            헷갈릴 때도 있어
          </div>
          <div className="mnist-story-postoffice-sprite mnist-baseline-explanation-robot is-fail">
            {postOfficeBotFailFrames.map((source, index) => (
              <img
                key={source}
                className={`mnist-story-postoffice-sprite-frame frame-${index + 1}`}
                src={source}
                alt=""
              />
            ))}
          </div>
        </div>
      </div>

      <aside
        className="mnist-story-prelude-dialogue mnist-baseline-explanation-dialogue"
        aria-label="아이의 AI 학습 설명"
      >
        <img
          className="mnist-story-prelude-guide"
          src={aiIdleSrc}
          alt=""
          aria-hidden="true"
        />
        <div className="mnist-story-prelude-copy">
          <strong>아이</strong>
          <MnistStoryTypewriterText
            key={currentDialogue}
            className="mnist-story-prelude-typewriter"
            text={currentDialogue}
            onComplete={() => setIsDialogueComplete(true)}
          />
        </div>
        <button
          type="button"
          className="mnist-story-action"
          disabled={!isDialogueComplete}
          onClick={handleAdvanceDialogue}
        >
          다음
        </button>
      </aside>
    </div>
  );
}

export default function MnistPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fromStory = searchParams.get("fromStory") === "1";

  if (fromStory) {
    return (
      <MnistStoryPage
        onComplete={() =>
          navigate("/story/mnist?phase=ending", { replace: true })
        }
      />
    );
  }

  return <MnistLearningPage />;
}

function MnistStoryPage({ onComplete }: { onComplete: () => void }) {
  const { user } = useAuth();
  const ownerKey = user ? `user:${user.userId}` : "dev-local";
  const storage = useMemo(
    () => createLocalStorageMnistStorage(ownerKey),
    [ownerKey],
  );
  const [collectedSamples, setCollectedSamples] = useState<MnistSample[]>([]);

  return (
    <main className="mnist-story-page">
      <MnistStoryExperience
        collectedSamples={collectedSamples}
        displayVariant="story"
        selectedCharacterId={user?.selectedCharacter?.characterId}
        scriptFinalTestPredictions
        onCollectSample={async (sample) => {
          const savedSample = await storage.addCumulativeSample(sample);
          storage.addSample(1, savedSample);
          setCollectedSamples((prev) => [...prev, savedSample]);
          return savedSample;
        }}
        onTrainSamples={async (samples) => {
          const summary = await trainDenseHead(samples, {
            persistPersonalWeights: false,
          });
          storage.setTrainSummary(1, summary);
        }}
        onComplete={onComplete}
      />
    </main>
  );
}

function MnistLearningPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const phase = searchParams.get("phase");
  const showModeSelect = !phase;
  const showGame = phase === "game";

  const enterPhase = (next: "tutorial" | "challenge" | "game") => {
    setSearchParams({ phase: next });
  };
  const replaceToModeSelect = () => {
    if (phase !== null) setSearchParams({}, { replace: true });
  };

  // 새로고침으로 stage 기반 phase에 직접 진입한 경우 모드 선택으로 강제 복귀
  // (currentMode/currentStage가 마운트마다 초기화되므로 일관된 상태를 유지하기 위함)
  useEffect(() => {
    if (phase === "tutorial" || phase === "challenge") {
      setSearchParams({}, { replace: true });
    }
  }, []);

  const { user } = useAuth();
  const ownerKey = user ? `user:${user.userId}` : "dev-local";
  const playerAssets = getPlayerCharacterAssets(user?.selectedCharacter?.characterId);
  const mnistReadyCheerCharacters = useMemo(
    () => getMnistReadyCheerCharacters(playerAssets.idlePortrait),
    [playerAssets.idlePortrait],
  );
  const storage = useMemo(
    () => createLocalStorageMnistStorage(ownerKey),
    [ownerKey],
  );

  const [currentStage, setCurrentStage] =
    useState<MnistStageId>("baseline-test");
  const [currentMode, setCurrentMode] = useState<MnistMode>("tutorial");
  const [completedStages, setCompletedStages] = useState<Set<MnistStageId>>(
    new Set(),
  );
  const [hasDrawing, setHasDrawing] = useState(false);
  const [testCount, setTestCount] = useState(0);
  const [dialog, setDialog] = useState<
    | "locked-challenge"
    | "locked-game"
    | "restart-tutorial"
    | "training-entry-choice"
    | null
  >(null);
  const [cumulativeSamples, setCumulativeSamples] = useState<MnistSample[]>([]);
  const [experienceSamples, setExperienceSamples] = useState<MnistSample[]>([]);
  const [isExperienceChallenge, setIsExperienceChallenge] = useState(false);
  const [isCumulativeLoading, setIsCumulativeLoading] = useState(false);
  const [hasLoadedCumulativeSamples, setHasLoadedCumulativeSamples] =
    useState(false);
  const [trainingState, setTrainingState] =
    useState<MnistTrainingStateResponse | null>(null);
  const [isTrainingStateLoading, setIsTrainingStateLoading] = useState(false);
  const [scenarioProgress, setScenarioProgress] =
    useState<LearningScenarioProgress | null>(null);
  const [challengeBaselineBestAccuracy, setChallengeBaselineBestAccuracy] =
    useState<number | null>(null);
  const [isRestartingTutorial, setIsRestartingTutorial] = useState(false);
  const [restartTutorialError, setRestartTutorialError] = useState("");

  const mnistStoryCompleted = useMemo(
    () =>
      scenarioProgress?.scenarios.find(
        (entry) => entry.scenarioCode === "MNIST",
      )?.completed ?? false,
    [scenarioProgress],
  );
  const [isBaselineAnalyzing, setIsBaselineAnalyzing] = useState(false);
  const [showStoryPrelude, setShowStoryPrelude] = useState(false);
  const [showStoryUpgradePrelude, setShowStoryUpgradePrelude] = useState(false);
  const [showBaselineExplanation, setShowBaselineExplanation] = useState(false);
  const [showBaselineGuide, setShowBaselineGuide] = useState(false);
  const [showChallengePrelude, setShowChallengePrelude] = useState(false);
  const challengeTutorialKey = useMemo(
    () =>
      `${CHALLENGE_TUTORIAL_SEEN_KEY_PREFIX}:${user ? `user:${user.userId}` : "dev-local"}`,
    [user],
  );
  const storyTrainingInitialState = useMemo(
    () => createMnistStoryTrainingInitialState(),
    [],
  );
  const [storyCollectionState, setStoryCollectionState] =
    useState<MnistStoryExperienceState>(() =>
      createInitialMnistStoryExperienceState(),
    );
  const [storyTrainingState, setStoryTrainingState] =
    useState<MnistStoryExperienceState>(() => storyTrainingInitialState);
  const [isStoryTrainingPredicting, setIsStoryTrainingPredicting] =
    useState(false);
  const [baselineDiscoveryAttempt, setBaselineDiscoveryAttempt] = useState(0);
  const experienceHomeButtonRef = useRef<HTMLButtonElement>(null);
  const [experienceHomeButtonWidth, setExperienceHomeButtonWidth] = useState(0);
  const storyTestPadRef = useRef<MnistStoryTestPadHandle>(null);
  const pendingStoryTrainSummaryRef = useRef<MnistTrainSummary | null>(null);
  const hasFiredStoryTrainReadyConfettiRef = useRef(false);
  const shouldCelebrateStoryTrainRef = useRef(false);

  const tutorialCompleted = trainingState?.trained ?? false;
  const canStartChallenge =
    mnistStoryCompleted && (trainingState?.imageCount ?? 0) >= 30;

  useLayoutEffect(() => {
    const button = experienceHomeButtonRef.current;
    if (!button) return;

    const updateButtonWidth = () => {
      setExperienceHomeButtonWidth(button.getBoundingClientRect().width);
    };

    updateButtonWidth();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateButtonWidth);
      return () => window.removeEventListener("resize", updateButtonWidth);
    }

    const observer = new ResizeObserver(updateButtonWidth);
    observer.observe(button);

    return () => observer.disconnect();
  }, [showModeSelect]);

  const {
    isModelReady,
    isPredicting,
    prediction,
    handlePredict,
    resetPrediction,
  } = useMnistPredict(storage, currentStage);

  const refreshCumulativeSamples = async () => {
    setIsCumulativeLoading(true);
    try {
      setCumulativeSamples(await storage.getSamples());
      setHasLoadedCumulativeSamples(true);
    } finally {
      setIsCumulativeLoading(false);
    }
  };

  const refreshTrainingState = async () => {
    if (!user) {
      setTrainingState(null);
      setIsTrainingStateLoading(false);
      return;
    }

    setIsTrainingStateLoading(true);
    try {
      setTrainingState(await fetchMnistTrainingState());
    } catch {
      setTrainingState(null);
    } finally {
      setIsTrainingStateLoading(false);
    }
  };

  const refreshScenarioProgress = async () => {
    if (!user) {
      setScenarioProgress(null);
      return;
    }
    try {
      setScenarioProgress(await fetchLearningScenarioProgress());
    } catch {
      setScenarioProgress(null);
    }
  };

  useEffect(() => {
    if (trainingState === null) return;

    // 진짜 신규(가중치도 없고 DB 이미지도 0장)일 때만 로컬 리셋
    if (!trainingState.trained && trainingState.imageCount === 0) {
      storage.reset();
      setCurrentStage("baseline-test");
      setCurrentMode("tutorial");
      setCompletedStages(new Set());
      replaceToModeSelect();
      setShowStoryPrelude(false);
      setShowStoryUpgradePrelude(false);
      setShowBaselineExplanation(false);
      setShowBaselineGuide(false);
      setShowChallengePrelude(false);
      setStoryCollectionState(createInitialMnistStoryExperienceState());
      setStoryTrainingState(createMnistStoryTrainingInitialState());
      setBaselineDiscoveryAttempt(0);
      setHasDrawing(false);
      setTestCount(0);
      setCumulativeSamples([]);
      setExperienceSamples([]);
      setIsExperienceChallenge(false);
      setHasLoadedCumulativeSamples(false);
      resetPrediction();
      return;
    }

    // 스토리 사용자(이미지 있음, 가중치 없음) 또는 학습 완료 사용자: DB 동기화
    setCurrentStage(storage.getCurrentStage());
    setCompletedStages(new Set());
    replaceToModeSelect();
    void refreshCumulativeSamples();
  }, [storage, trainingState?.trained, trainingState?.imageCount]);

  useEffect(() => {
    if (showModeSelect) {
      void refreshTrainingState();
      void refreshScenarioProgress();
    }
  }, [showModeSelect, user?.userId]);

  useEffect(() => {
    const showStoryTrainReadyCheer =
      currentMode === "tutorial" &&
      currentStage === "train-round1" &&
      storyTrainingState.step === "ready-to-train";
    const shouldFireStoryTrainReadyConfetti =
      showStoryTrainReadyCheer && shouldCelebrateStoryTrainRef.current;

    if (!showStoryTrainReadyCheer) {
      hasFiredStoryTrainReadyConfettiRef.current = false;
      shouldCelebrateStoryTrainRef.current = false;
      return;
    }
    if (!shouldFireStoryTrainReadyConfetti) return;
    if (hasFiredStoryTrainReadyConfettiRef.current) return;

    hasFiredStoryTrainReadyConfettiRef.current = true;
    shouldCelebrateStoryTrainRef.current = false;
    fireMnistReadyConfetti();
  }, [currentMode, currentStage, storyTrainingState.step]);

  const goToNextStage = () => {
    const currentIndex = STAGE_ORDER.indexOf(currentStage);
    if (currentIndex < STAGE_ORDER.length - 1) {
      setCompletedStages((prev) => new Set([...prev, currentStage]));
      const nextStage = STAGE_ORDER[currentIndex + 1];
      setCurrentStage(nextStage);
      storage.setCurrentStage(nextStage);
      setShowStoryUpgradePrelude(false);
      setShowBaselineExplanation(false);
      setShowBaselineGuide(false);
      setHasDrawing(false);
      resetPrediction();
    }
  };

  const goToNextChallengeStage = () => {
    const currentIndex = CHALLENGE_STAGE_ORDER.indexOf(currentStage);
    if (currentIndex < CHALLENGE_STAGE_ORDER.length - 1) {
      setCompletedStages((prev) => new Set([...prev, currentStage]));
      const nextStage = CHALLENGE_STAGE_ORDER[currentIndex + 1];
      setCurrentStage(nextStage);
      setHasDrawing(false);
      resetPrediction();
    }
  };

  const resetLearningState = () => {
    storage.reset();
    setCurrentStage("baseline-test");
    setCompletedStages(new Set());
    setShowStoryPrelude(false);
    setShowStoryUpgradePrelude(false);
    setShowBaselineExplanation(false);
    setShowBaselineGuide(false);
    setStoryCollectionState(createInitialMnistStoryExperienceState());
    setStoryTrainingState(createMnistStoryTrainingInitialState());
    setBaselineDiscoveryAttempt(0);
    setHasDrawing(false);
    setTestCount(0);
    setCumulativeSamples([]);
    setExperienceSamples([]);
    setIsExperienceChallenge(false);
    setHasLoadedCumulativeSamples(false);
    resetPrediction();
  };

  const startTutorial = () => {
    // "숫자 카드 모으기" 진입 시 무조건 리셋 — 단, 다이얼로그로 데이터 손실을 먼저 알린다.
    setRestartTutorialError("");
    setDialog("restart-tutorial");
  };

  const restartTutorial = () => {
    setRestartTutorialError("");
    setDialog("restart-tutorial");
  };

  const confirmRestartTutorial = async () => {
    setIsRestartingTutorial(true);
    setRestartTutorialError("");

    try {
      if (user) {
        await resetMnistTrainingState();
      }

      resetLearningState();
      setTrainingState(null);
      setChallengeBaselineBestAccuracy(null);
      setCurrentMode("tutorial");
      setDialog(null);
      enterPhase("tutorial");
      setShowStoryPrelude(true);
      setShowStoryUpgradePrelude(false);
    } catch {
      setRestartTutorialError(
        "서버 학습 기록을 초기화하지 못했어요. 잠시 후 다시 시도해 주세요.",
      );
    } finally {
      setIsRestartingTutorial(false);
    }
  };

  const startChallenge = () => {
    setIsExperienceChallenge(false);
    setExperienceSamples([]);
    setChallengeBaselineBestAccuracy(trainingState?.bestAccuracy ?? null);
    setCurrentMode("challenge");
    enterPhase("challenge");
    setShowStoryPrelude(false);
    setShowStoryUpgradePrelude(false);
    setShowBaselineExplanation(false);
    setShowBaselineGuide(false);
    setCurrentStage("collect-round2");
    setCompletedStages(new Set());

    // 첫 진입 시에만 챌린지 튜토리얼 가이드 표시
    try {
      if (
        typeof window !== "undefined" &&
        localStorage.getItem(challengeTutorialKey) !== "true"
      ) {
        setShowChallengePrelude(true);
      }
    } catch {
      // localStorage 접근 실패 시 무시
    }
  };

  const openTrainingEntryChoice = () => {
    setDialog("training-entry-choice");
  };

  const startTrainingEntry = () => {
    setDialog(null);
    if (!canStartChallenge) {
      setDialog("locked-challenge");
      return;
    }
    startChallenge();
  };

  const startExperienceChallenge = () => {
    setDialog(null);
    setIsExperienceChallenge(true);
    setExperienceSamples([]);
    setChallengeBaselineBestAccuracy(trainingState?.bestAccuracy ?? null);
    setCurrentMode("challenge");
    enterPhase("challenge");
    setShowStoryPrelude(false);
    setShowStoryUpgradePrelude(false);
    setShowBaselineExplanation(false);
    setShowBaselineGuide(false);
    setShowChallengePrelude(false);
    setCurrentStage("collect-round2");
    setCompletedStages(new Set());
    setHasDrawing(false);
    setTestCount(0);
    resetPrediction();
  };

  const completeChallengePrelude = () => {
    try {
      localStorage.setItem(challengeTutorialKey, "true");
    } catch {
      // ignore
    }
    setShowChallengePrelude(false);
  };

  const startGame = () => {
    enterPhase("game");
  };

  const exitGame = () => {
    navigate(-1);
  };

  const retryChallenge = () => {
    const bestRun = getBestRun(storage.getTrainRuns());
    setChallengeBaselineBestAccuracy((previous) =>
      getHigherAccuracy(previous, bestRun?.accuracy),
    );
    setCurrentStage("collect-round2");
    setCompletedStages(new Set());
    setShowStoryPrelude(false);
    setShowStoryUpgradePrelude(false);
    setShowBaselineExplanation(false);
    setShowBaselineGuide(false);
    setHasDrawing(false);
    setTestCount(0);
    resetPrediction();
    void refreshCumulativeSamples();
  };

  const finishChallenge = () => {
    setCurrentStage("baseline-test");
    setCompletedStages(new Set());
    setHasDrawing(false);
    setTestCount(0);
    setChallengeBaselineBestAccuracy(null);
    setShowStoryPrelude(false);
    setShowStoryUpgradePrelude(false);
    setShowBaselineExplanation(false);
    setShowBaselineGuide(false);
    replaceToModeSelect();
    resetPrediction();
    void refreshTrainingState();
  };

  function finishStoryTutorialTraining(summary: MnistTrainSummary) {
    storage.setTrainSummary(1, summary);
    storage.setCurrentStage("baseline-test");
    setCurrentStage("baseline-test");
    setCompletedStages(new Set());
    setHasDrawing(false);
    setTestCount(0);
    setShowStoryUpgradePrelude(false);
    resetPrediction();
    replaceToModeSelect();
    void refreshTrainingState();
  }

  function startStoryUpgradeTraining(summary: MnistTrainSummary) {
    storage.setTrainSummary(1, summary);
    storage.setCurrentStage("collect-round2");
    setChallengeBaselineBestAccuracy(trainingState?.bestAccuracy ?? null);
    setCurrentMode("challenge");
    enterPhase("challenge");
    setCurrentStage("collect-round2");
    setCompletedStages(new Set());
    setHasDrawing(false);
    setTestCount(0);
    setShowStoryUpgradePrelude(false);
    resetPrediction();
    void refreshCumulativeSamples();
  }

  function renderTestScreen() {
    const isBaselineTest = currentStage === "baseline-test";
    const isTestScanning = isBaselineTest ? isBaselineAnalyzing : isPredicting;
    const hasBaselineResult =
      isBaselineTest && hasDrawing && prediction.status === "success";
    const canProceed = isBaselineTest
      ? testCount >= MIN_BASELINE_TEST_COUNT
      : testCount >= 3;
    const isBaselineGuideActive = isBaselineTest && showBaselineGuide;
    const visiblePrediction = hasDrawing
      ? prediction
      : {
          ...prediction,
          description: isBaselineTest
            ? "손글씨 숫자를 보여주면 우체국 AI의 답이 여기에 나와요."
            : "숫자를 그려야 AI의 결과를 볼 수 있어요.",
        };
    const handleTestPredict = async (canvas: HTMLCanvasElement) => {
      if (isBaselineTest) {
        setIsBaselineAnalyzing(true);
        await waitForNextPaint();
        await wait(50);
      }

      try {
        const [recorded] = await Promise.all([
          handlePredict(canvas),
          isBaselineTest
            ? wait(MIN_BASELINE_TEST_ANALYSIS_MS)
            : Promise.resolve(),
        ]);

        if (recorded) setTestCount((prev) => prev + 1);
      } finally {
        if (isBaselineTest) setIsBaselineAnalyzing(false);
      }
    };

    if (isBaselineTest) {
      const handleBaselineDiscoveryPredict = async (
        canvas: HTMLCanvasElement,
      ) => {
        const result = await predictMnist(canvas);
        const first = result.topCandidates[0];

        if (result.activePixelCount === 0 || !first) return null;

        storage.addBaselineRecord({
          predicted: Number(first.digit),
          confidence: first.score,
        });
        setTestCount((prev) => prev + 1);
        return Number(first.digit);
      };
      const handleBaselineDiscoveryComplete = () => {
        if (testCount >= MIN_BASELINE_TEST_COUNT) {
          setTestCount(0);
          setBaselineDiscoveryAttempt(0);
          setShowBaselineExplanation(true);
          return;
        }

        setBaselineDiscoveryAttempt((prev) => prev + 1);
        resetPrediction();
      };
      const handleBaselineDiscoveryRetry = () => {
        setBaselineDiscoveryAttempt((prev) => prev + 1);
        resetPrediction();
      };

      return (
        <div className="mnist-story-test-scene">
          <MnistDiscoveryHandwritingScene
            key={`write-test-${baselineDiscoveryAttempt}`}
            phase="write-test"
            className="mnist-learning-discovery-test"
            targetDigit={3}
            coachmarkText="회색 3을 따라 써보자."
            actionLabels={{
              predict: "AI에게 보여주기",
              next:
                testCount >= MIN_BASELINE_TEST_COUNT
                  ? "다음"
                  : "한 번 더 써보기",
              clear: "다시 쓰기",
              retry: "한 번 더 써보기",
            }}
            alwaysShowActions
            forceTargetMisread={false}
            predictDigit={handleBaselineDiscoveryPredict}
            onComplete={handleBaselineDiscoveryComplete}
            onRetry={
              testCount >= MIN_BASELINE_TEST_COUNT
                ? handleBaselineDiscoveryRetry
                : undefined
            }
          />
        </div>
      );
    }

    const testBoard = (
      <div
        className={[
          isBaselineTest ? "mnist-board mnist-story-test-board" : "mnist-board",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {isBaselineTest ? (
          <div className="mnist-story-test-pad-stack">
            <MnistStoryTestPad
              ref={storyTestPadRef}
              isDisabled={isBaselineGuideActive}
              isSubmitDisabled={hasBaselineResult || canProceed}
              isPredicting={isTestScanning}
              onDrawChange={(drawing) => {
                setHasDrawing(drawing);
                if (!drawing) resetPrediction();
              }}
              onPredict={handleTestPredict}
            />
            {hasBaselineResult && !canProceed && !isBaselineGuideActive ? (
              <div
                className="mnist-story-test-child-coach"
                role="note"
                aria-label="아이의 추가 테스트 안내"
              >
                <img src={aiIdleSrc} alt="" aria-hidden="true" />
                <p>
                  <strong>아이</strong>
                  <span>
                    다른 모양으로 한 번 더 써보자. AI가 어떻게 읽는지 비교해볼
                    수 있어.
                  </span>
                </p>
              </div>
            ) : null}
          </div>
        ) : (
          <MnistDrawPanel
            guideSteps={guideSteps}
            isModelReady={isModelReady}
            isPredicting={isTestScanning}
            onClear={() => {
              setHasDrawing(false);
              resetPrediction();
            }}
            onDrawChange={(drawing) => {
              setHasDrawing(drawing);
            }}
            onPredict={handleTestPredict}
          />
        )}

        <section className="mnist-side-column mnist-test-side">
          {isBaselineTest && (
            <div
              className="mnist-story-postoffice-ai mnist-story-test-ai"
              aria-live="polite"
            >
              <div
                className={`mnist-story-postoffice-sprite ${isTestScanning ? "is-scanning" : "is-idle"}`}
              >
                {(isTestScanning
                  ? postOfficeBotScanFrames
                  : postOfficeBotIdleFrames
                ).map((source, index) => (
                  <img
                    key={source}
                    className={`mnist-story-postoffice-sprite-frame frame-${index + 1}`}
                    src={source}
                    alt=""
                    aria-hidden="true"
                  />
                ))}
              </div>
              <div
                className={[
                  "mnist-speech-bubble mnist-speech-bubble-left mnist-story-postoffice-bubble mnist-story-test-ai-bubble",
                  isTestScanning ? "is-scanning" : "",
                  isBaselineGuideActive ? "mnist-story-guide-muted" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                aria-hidden={isBaselineGuideActive || undefined}
              >
                {isTestScanning
                  ? "살펴보는 중입니다."
                  : hasBaselineResult
                    ? `이건 ${visiblePrediction.featuredLabel}입니다`
                    : "숫자를 보여주면 제가 읽어볼게요."}
              </div>
            </div>
          )}
          {isBaselineTest ? (
            <div
              className={[
                "mnist-story-test-actions",
                isBaselineGuideActive ? "mnist-story-guide-muted" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              aria-hidden={isBaselineGuideActive || undefined}
            >
              {canProceed ? (
                <button
                  type="button"
                  className="mnist-story-action"
                  onClick={() => {
                    setTestCount(0);
                    goToNextStage();
                  }}
                >
                  다음
                </button>
              ) : hasBaselineResult ? (
                <button
                  type="button"
                  className="mnist-story-action"
                  onClick={() => {
                    storyTestPadRef.current?.clear();
                    setHasDrawing(false);
                    resetPrediction();
                  }}
                >
                  한 번 더 써보기
                </button>
              ) : (
                <button
                  type="button"
                  className="mnist-story-action"
                  disabled={!isModelReady || isTestScanning}
                  onClick={() => storyTestPadRef.current?.predict()}
                >
                  {isTestScanning ? "살펴보는 중..." : "AI에게 보여주기"}
                </button>
              )}
              <button
                type="button"
                className="mnist-story-clear"
                onClick={() => {
                  storyTestPadRef.current?.clear();
                  setHasDrawing(false);
                  resetPrediction();
                }}
              >
                다시 쓰기
              </button>
            </div>
          ) : !isBaselineTest ? (
            <MnistResultPanel prediction={visiblePrediction} />
          ) : null}
          {!isBaselineTest && (
            <article className="mnist-panel mnist-observe-card">
              <div className="mnist-panel-head">
                <div>
                  <h2>관찰 미션</h2>
                </div>
                <span className="mnist-badge">
                  {Math.min(testCount, 3)} / 3
                </span>
              </div>
              <p>
                숫자를 세 번 그려보고, AI가 어떤 숫자로 판단하는지 결과 칸에서
                비교해 보세요.
              </p>
              <div
                className="mnist-observe-steps"
                aria-label="관찰 미션 진행도"
              >
                {Array.from({ length: 3 }, (_, index) => (
                  <span
                    key={index}
                    className={`mnist-observe-step${testCount > index ? " done" : ""}`}
                  />
                ))}
              </div>
            </article>
          )}
          {canProceed && !isBaselineTest && (
            <button
              type="button"
              className="btn-confirm mnist-next-button mnist-test-next-button"
              onClick={() => {
                setTestCount(0);
                goToNextStage();
              }}
            >
              다음 단계로
            </button>
          )}
        </section>
      </div>
    );

    return testBoard;
  }

  function renderCollectScreen() {
    const round: 1 | 2 = currentStage === "collect-round2" ? 2 : 1;
    const roundData = storage.getRoundData(round);
    const useStoryCollection =
      currentMode === "tutorial" && currentStage === "collect-round1";

    if (useStoryCollection) {
      const collectionReaction = getMnistStoryExperienceCharacterReaction(
        storyCollectionState,
        user?.nickname,
      );
      const initialCollectionReaction: {
        speaker: keyof typeof MNIST_COLLECTION_REACTION_IMAGES;
        message: string;
      } | null =
        storyCollectionState.step === "collect-cards" &&
        storyCollectionState.currentDigitIndex === 0 &&
        storyCollectionState.collectedCount <
          MNIST_ZERO_COLLECTION_REACTION_MESSAGES.length
          ? {
              speaker: "아이",
              message:
                MNIST_ZERO_COLLECTION_REACTION_MESSAGES[
                  storyCollectionState.collectedCount
                ],
            }
          : null;
      const visibleCollectionReaction =
        collectionReaction ?? initialCollectionReaction;
      const showCollectionReaction =
        visibleCollectionReaction !== null &&
        storyCollectionState.step === "collect-cards";

      return (
        <div
          className="story-mnist-interaction-layer"
          data-story-learning-connected="true"
        >
          <MnistStoryExperience
            collectedSamples={roundData.samples}
            displayVariant="story"
            selectedCharacterId={user?.selectedCharacter?.characterId}
            collectionReactionSlot={
              showCollectionReaction && visibleCollectionReaction ? (
                <div
                  className="story-mnist-collection-reaction"
                  aria-hidden="true"
                >
                  <div className="story-mnist-collection-reaction-character">
                    <img
                      src={
                        MNIST_COLLECTION_REACTION_IMAGES[
                          visibleCollectionReaction.speaker
                        ]
                      }
                      alt=""
                    />
                    <div className="mnist-speech-bubble story-mnist-collection-reaction-bubble">
                      {visibleCollectionReaction.message}
                    </div>
                  </div>
                </div>
              ) : null
            }
            completeAfterCollection
            onStateChange={setStoryCollectionState}
            onCollectSample={async (sample) => {
              const savedSample = await storage.addCumulativeSample(sample);
              storage.addSample(1, savedSample);
              await refreshCumulativeSamples();
              return savedSample;
            }}
            onComplete={() => {
              shouldCelebrateStoryTrainRef.current = true;
              setTestCount(0);
              goToNextStage();
            }}
          />
        </div>
      );
    }

    const handleCollect = async (sample: MnistSample) => {
      if (isExperienceChallenge) {
        setExperienceSamples((prev) => [
          ...prev,
          {
            ...sample,
            id: `experience-${Date.now()}-${prev.length}`,
          },
        ]);
        setTestCount((prev) => prev + 1);
        return;
      }

      const savedSample = await storage.addCumulativeSample(sample);
      storage.addSample(round, savedSample);
      await refreshCumulativeSamples();
      setTestCount((prev) => prev + 1);
    };

    const handleUpdateSample = async (
      id: string,
      patch: Partial<MnistSample>,
    ) => {
      if (isExperienceChallenge) {
        setExperienceSamples((prev) =>
          prev.map((sample) =>
            sample.id === id ? { ...sample, ...patch, updatedAt: Date.now() } : sample,
          ),
        );
        return;
      }

      await storage.updateSample(id, patch);
      await refreshCumulativeSamples();
    };

    const handleDeleteSample = async (id: string) => {
      if (isExperienceChallenge) {
        setExperienceSamples((prev) => prev.filter((sample) => sample.id !== id));
        return;
      }

      await storage.deleteSample(id);
      await refreshCumulativeSamples();
    };

    return (
      <MnistCollectScreen
        className="mnist-story-collect-board"
        collected={isExperienceChallenge ? experienceSamples : roundData.samples}
        gallerySamples={isExperienceChallenge ? experienceSamples : cumulativeSamples}
        isRound2={round === 2}
        mode={currentMode}
        useRound2Design={currentMode === "challenge"}
        kioskLayout={currentMode === "challenge"}
        allowCompleteAnytime={isExperienceChallenge}
        isLoadingSamples={
          currentMode === "challenge" &&
          !isExperienceChallenge &&
          isCumulativeLoading &&
          !hasLoadedCumulativeSamples
        }
        trainRuns={currentMode === "challenge" && !isExperienceChallenge ? storage.getTrainRuns() : []}
        bestAccuracy={
          currentMode === "challenge" && !isExperienceChallenge
            ? getHigherAccuracy(
                trainingState?.bestAccuracy,
                challengeBaselineBestAccuracy,
              )
            : null
        }
        onCollect={handleCollect}
        onUpdateSample={handleUpdateSample}
        onDeleteSample={handleDeleteSample}
        onComplete={() => {
          setTestCount(0);
          if (currentMode === "challenge") {
            goToNextChallengeStage();
          } else {
            goToNextStage();
          }
        }}
      />
    );
  }

  function renderTrainScreen() {
    const round: 1 | 2 = currentStage === "train-round2" ? 2 : 1;
    const roundData = storage.getRoundData(round);
    const trainSamples = isExperienceChallenge
      ? experienceSamples
      : round === 2
        ? cumulativeSamples
        : cumulativeSamples.length > 0
          ? cumulativeSamples
          : roundData.samples;

    const handleTrainComplete = (summary: MnistTrainSummary) => {
      if (isExperienceChallenge) {
        setExperienceSamples([]);
        startGame();
        return;
      }

      storage.setTrainSummary(round, summary);
      if (currentMode === "challenge") {
        const run: MnistTrainRun = {
          ...summary,
          id: createTrainRunId(),
          mode: "challenge",
          digitCounts: countSamplesByDigit(trainSamples),
        };
        storage.addTrainRun(run);
        setCurrentStage("challenge-result");
        setCompletedStages(new Set(["collect-round2", "train-round2"]));
        setHasDrawing(false);
        setTestCount(0);
        resetPrediction();
        void refreshCumulativeSamples();
        return;
      }
      goToNextStage();
    };

    if (currentMode === "tutorial" && currentStage === "train-round1") {
      const showStoryTrainReadyCheer =
        storyTrainingState.step === "ready-to-train";
      const storyTrainingReaction = getMnistStoryExperienceCharacterReaction(
        storyTrainingState,
        user?.nickname,
      );

      return (
        <div
          className={[
            "story-mnist-interaction-layer",
            showStoryTrainReadyCheer ? "is-story-train-ready" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          data-story-learning-connected="true"
        >
          <MnistStoryExperience
            collectedSamples={trainSamples}
            displayVariant="story"
            initialState={storyTrainingInitialState}
            selectedCharacterId={user?.selectedCharacter?.characterId}
            guideReactionSlot={renderMnistStoryTrainingGuideReaction(
              storyTrainingReaction,
              isStoryTrainingPredicting,
              storyTrainingState,
            )}
            onStateChange={(nextState) => {
              setStoryTrainingState(nextState);
              if (nextState.step === "test-draw") {
                void refreshCumulativeSamples();
              }
            }}
            onPredictingChange={setIsStoryTrainingPredicting}
            onTrainSamples={async (samples) => {
              pendingStoryTrainSummaryRef.current = null;
              const summary = await trainDenseHead(samples, {
                includeExternalSamples: false,
              });
              pendingStoryTrainSummaryRef.current = summary;
            }}
            onComplete={() => {
              const summary = pendingStoryTrainSummaryRef.current;
              if (!summary) return;

              storage.setTrainSummary(1, summary);
              setShowStoryUpgradePrelude(true);
            }}
          />
          {showStoryTrainReadyCheer ? (
            <>
              <style>{`.mnist-character { opacity: 0 !important; }`}</style>
              <div className="story-mnist-ready-cheer" aria-hidden="true">
                {mnistReadyCheerCharacters.map((character) => (
                  <div
                    key={character.id}
                    className={`story-mnist-ready-cheer-character ${character.id}`}
                  >
                    <img src={character.imageSrc} alt="" />
                    <div className="mnist-speech-bubble story-mnist-ready-cheer-bubble">
                      {character.message}
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : null}
        </div>
      );
    }

    return (
      <MnistTrainScreen
        className="mnist-story-train-screen"
        samples={trainSamples}
        isRound2={round === 2}
        mode={currentMode}
        useRound2Design={currentMode === "challenge"}
        simulateTraining={isExperienceChallenge}
        onComplete={handleTrainComplete}
        onBack={
          currentMode === "challenge"
            ? () => {
                setCurrentStage("collect-round2");
                setCompletedStages(new Set());
                setHasDrawing(false);
                resetPrediction();
              }
            : undefined
        }
      />
    );
  }

  function renderCurrentStage() {
    if (showGame) {
      return (
        <MnistGameScreen
          onExit={exitGame}
          useDefaultModel={isExperienceChallenge}
        />
      );
    }

    if (showModeSelect) {
      return (
        <MnistModeSelectScreen
          tutorialCompleted={tutorialCompleted}
          mnistStoryCompleted={mnistStoryCompleted}
          trainingState={trainingState}
          isTrainingStateLoading={isTrainingStateLoading}
          onStartTutorial={startTutorial}
          onRestartTutorial={restartTutorial}
          onStartChallenge={openTrainingEntryChoice}
          onLockedChallenge={openTrainingEntryChoice}
          onStartGame={startGame}
          onLockedGame={() => setDialog("locked-game")}
        />
      );
    }

    if (showStoryUpgradePrelude) {
      return (
        <MnistStoryUpgradePreludeScreen
          onUpgrade={() => {
            const summary = pendingStoryTrainSummaryRef.current;
            if (!summary) return;

            pendingStoryTrainSummaryRef.current = null;
            startStoryUpgradeTraining(summary);
          }}
          onHome={() => {
            const summary = pendingStoryTrainSummaryRef.current;
            if (!summary) return;

            pendingStoryTrainSummaryRef.current = null;
            finishStoryTutorialTraining(summary);
          }}
        />
      );
    }

    if (showStoryPrelude) {
      return (
        <MnistStoryPreludeScreen
          onStartTest={() => {
            setCurrentStage("baseline-test");
            setCompletedStages(new Set());
            setHasDrawing(false);
            setTestCount(0);
            setBaselineDiscoveryAttempt(0);
            setShowStoryPrelude(false);
            setShowBaselineExplanation(false);
            setShowBaselineGuide(false);
            resetPrediction();
          }}
        />
      );
    }

    if (showChallengePrelude) {
      return <MnistChallengePreludeScreen onStart={completeChallengePrelude} />;
    }

    if (showBaselineExplanation) {
      return (
        <MnistBaselineExplanationScreen
          onNext={() => {
            setShowBaselineExplanation(false);
            goToNextStage();
          }}
        />
      );
    }

    switch (currentStage) {
      case "baseline-test":
      case "retest-round1":
      case "retest-round2":
        return renderTestScreen();
      case "insight-round2":
        return (
          <div className="mnist-story-result-screen">
            <MnistInsightScreen onNext={goToNextStage} />
          </div>
        );
      case "collect-round1":
      case "collect-round2":
        return renderCollectScreen();
      case "train-round1":
      case "train-round2":
        return renderTrainScreen();
      case "challenge-result": {
        const trainRuns = storage.getTrainRuns();
        const currentRun = trainRuns.at(-1);
        const previousBestRun = getBestRun(trainRuns.slice(0, -1));

        if (!currentRun) {
          return renderCollectScreen();
        }

        return (
          <div className="mnist-story-result-screen">
            <MnistChallengeResultScreen
              currentRun={currentRun}
              previousBestRun={previousBestRun}
              previousBestAccuracy={getHigherAccuracy(
                challengeBaselineBestAccuracy,
                previousBestRun?.accuracy,
              )}
              onRetry={retryChallenge}
              onFinish={finishChallenge}
            />
          </div>
        );
      }
      case "final-compare": {
        const r1Summary = storage.getRoundData(1).trainSummary;
        const r2Summary = storage.getRoundData(2).trainSummary;
        return (
          <div className="mnist-story-result-screen">
            <MnistCompareScreen
              round1Summary={r1Summary}
              round2Summary={r2Summary}
              onFinish={() => {
                setCurrentStage("baseline-test");
                setCompletedStages(new Set());
                setHasDrawing(false);
                setTestCount(0);
                replaceToModeSelect();
                resetPrediction();
                void refreshTrainingState();
              }}
            />
          </div>
        );
      }
    }
  }

  const isStoryLearningSurface =
    !showModeSelect &&
    !showGame &&
    (currentMode === "tutorial" || showChallengePrelude);
  const isChallengeKiosk =
    !showModeSelect &&
    !showGame &&
    !showChallengePrelude &&
    currentMode === "challenge" &&
    (currentStage === "collect-round2" ||
      currentStage === "train-round2" ||
      currentStage === "challenge-result");
  const layoutClassName = [
    isChallengeKiosk ? "" : "modal-9slice",
    "mnist-layout",
    isChallengeKiosk ? "mnist-layout-challenge" : "",
    showModeSelect ? "mnist-layout-intro" : "",
    showGame ? "mnist-layout-game" : "",
    isStoryLearningSurface ? "mnist-layout-story" : "",
    isStoryLearningSurface
      ? `mnist-layout-story-${showStoryPrelude || showStoryUpgradePrelude || showBaselineExplanation || showChallengePrelude ? "prelude" : currentStage}`
      : "",
  ]
    .filter(Boolean)
    .join(" ");
  const layoutStyle = {
    "--mnist-game-score-left": `${88 + experienceHomeButtonWidth + 23}px`,
  } as CSSProperties;

  return (
    <section className={layoutClassName} style={layoutStyle}>
      <button
        ref={experienceHomeButtonRef}
        type="button"
        className="experience-home-button"
        onClick={() => navigate("/home")}
      >
        홈으로
      </button>
      {isStoryLearningSurface && (
        <div
          className="mnist-learning-story-background"
          style={{ backgroundImage: `url(${mnistPostOfficeBackgroundSrc})` }}
          aria-hidden="true"
        />
      )}
      <div className="label-header">
        <div className="lh-left" />
        <div className="lh-mid">숫자 우체국</div>
        <div className="lh-right" />
      </div>

      {!showModeSelect && !showGame && (
        <MnistStageIndicator
          currentStage={currentStage}
          completedStages={completedStages}
          mode={currentMode}
        />
      )}

      {renderCurrentStage()}

      {dialog === "locked-challenge" && (
        <div className="mnist-dialog-backdrop" role="presentation">
          <div
            className="mnist-dialog mnist-status-dialog"
            role="dialog"
            aria-modal="true"
          >
            <h2>아직 열리지 않았어요</h2>
            <p>아래 두 조건을 모두 만족해야해요.</p>
            <ul className="mnist-dialog-conditions">
              <li>
                <span>스토리 완료 여부</span>
                <strong className={mnistStoryCompleted ? "is-met" : "is-unmet"}>
                  <span
                    className={`mnist-dialog-icon mnist-dialog-icon-${mnistStoryCompleted ? "check" : "cross"}`}
                    role="img"
                    aria-label={mnistStoryCompleted ? "완료" : "미완료"}
                  />
                </strong>
              </li>
              <li>
                <span>손글씨 카드 갯수</span>
                <strong
                  className={
                    (trainingState?.imageCount ?? 0) >= 30
                      ? "is-met"
                      : "is-unmet"
                  }
                >
                  {String(trainingState?.imageCount ?? 0).padStart(2, "0")} / 30
                </strong>
              </li>
            </ul>
            <button
              type="button"
              className="btn-confirm mnist-next-button"
              onClick={() => setDialog(null)}
            >
              확인
            </button>
          </div>
        </div>
      )}

      {dialog === "locked-game" && (
        <div className="mnist-dialog-backdrop" role="presentation">
          <div
            className="mnist-dialog mnist-status-dialog"
            role="dialog"
            aria-modal="true"
          >
            <h2>아직 열리지 않았어요</h2>
            <p>아래 조건을 만족해야 산성비 게임에 참여할 수 있어요.</p>
            <ul className="mnist-dialog-conditions">
              {(() => {
                const hasAccuracy =
                  trainingState?.bestAccuracy !== null &&
                  trainingState?.bestAccuracy !== undefined;
                return (
                  <li>
                    <span>AI 학습 시키기 진행 여부</span>
                    <strong className={hasAccuracy ? "is-met" : "is-unmet"}>
                      <span
                        className={`mnist-dialog-icon mnist-dialog-icon-${hasAccuracy ? "check" : "cross"}`}
                        role="img"
                        aria-label={hasAccuracy ? "완료" : "미완료"}
                      />
                    </strong>
                  </li>
                );
              })()}
            </ul>
            <button
              type="button"
              className="btn-confirm mnist-next-button"
              onClick={() => setDialog(null)}
            >
              확인
            </button>
          </div>
        </div>
      )}

      {dialog === "training-entry-choice" && (
        <div className="mnist-dialog-backdrop" role="presentation">
          <div
            className="mnist-dialog mnist-status-dialog mnist-training-choice-dialog"
            role="dialog"
            aria-modal="true"
          >
            <h2>우체국 AI 학습시키기</h2>
            <p>
              실제 카드와 학습 기록을 사용하는 시작하기와, 기록 없이 흐름만
              확인하는 체험하기 중 하나를 골라주세요.
            </p>
            <div className="mnist-training-choice-grid">
              <button
                type="button"
                className="btn-confirm blue mnist-next-button"
                onClick={startExperienceChallenge}
              >
                체험하기
              </button>
              <button
                type="button"
                className="btn-confirm mnist-next-button"
                onClick={startTrainingEntry}
              >
                시작하기
              </button>
            </div>
            <button
              type="button"
              className="mnist-dialog-cancel"
              onClick={() => setDialog(null)}
            >
              닫기
            </button>
          </div>
        </div>
      )}

      {dialog === "restart-tutorial" && (
        <div className="mnist-dialog-backdrop" role="presentation">
          <div
            className="mnist-dialog mnist-status-dialog"
            role="dialog"
            aria-modal="true"
          >
            <h2>처음부터 다시 할까요?</h2>
            <p>지금까지 모은 손글씨와 학습 기록이 사라져요.</p>
            {restartTutorialError && (
              <p className="mnist-dialog-error">{restartTutorialError}</p>
            )}
            <div className="mnist-dialog-actions">
              <button
                type="button"
                className="btn-confirm blue mnist-next-button"
                disabled={isRestartingTutorial}
                onClick={() => setDialog(null)}
              >
                아니요
              </button>
              <button
                type="button"
                className="btn-confirm mnist-next-button"
                disabled={isRestartingTutorial}
                onClick={confirmRestartTutorial}
              >
                {isRestartingTutorial ? "초기화 중..." : "다시 시작"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
