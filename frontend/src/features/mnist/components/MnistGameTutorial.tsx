import { useEffect, useLayoutEffect, useState, type RefObject } from "react";
import { createPortal } from "react-dom";

import aiIdleSrc from "@/assets/sprites/characters/ai/ai-idle-1.webp";
import envelopeIdleSrc from "@/assets/images/mnist/envelope-card-idle.webp";
import envelopeOpen1Src from "@/assets/images/mnist/envelope-open-1.webp";
import envelopeOpen2Src from "@/assets/images/mnist/envelope-open-2.webp";
import envelopeOpen3Src from "@/assets/images/mnist/envelope-open-3.webp";
import envelopeTorn1Src from "@/assets/images/mnist/envelope-torn-1.webp";
import envelopeTorn2Src from "@/assets/images/mnist/envelope-torn-2.webp";
import envelopeTorn3Src from "@/assets/images/mnist/envelope-torn-3.webp";

export type MnistGameTutorialStep =
  | "intro-1"
  | "intro-2"
  | "intro-3"
  | "intro-4"
  | "spotlight-canvas"
  | "spotlight-prediction"
  | "spotlight-confidence"
  | "spotlight-success"
  | "spotlight-miss";

// eslint-disable-next-line react-refresh/only-export-components
export const MNIST_GAME_TUTORIAL_STEPS: MnistGameTutorialStep[] = [
  "intro-1",
  "intro-2",
  "intro-3",
  "intro-4",
  "spotlight-canvas",
  "spotlight-prediction",
  "spotlight-confidence",
  "spotlight-success",
  "spotlight-miss",
];

const STEP_TEXT: Record<MnistGameTutorialStep, string> = {
  "intro-1": "여기는 내가 만든 AI를 시험해 보는 곳이야.",
  "intro-2": "내 AI가 똑똑할수록 떨어지는 숫자를 잘 잡아내.",
  "intro-3": "부족하면 다시 학습시켜서 더 똑똑하게 만들면 돼!",
  "intro-4": "자, 내 AI 실력은 어디까지 왔을까? 한번 보자!",
  "spotlight-canvas": "이곳에 정답을 적어.",
  "spotlight-prediction":
    "내가 적은 글자를 AI가 어떤 숫자로 판단했는지 보여줘.",
  "spotlight-confidence":
    "여기 %는 AI가 얼마나 확신했는지 알려줘. 100%에 가까울수록 자신 있다는 뜻이야!",
  "spotlight-success": "정답을 맞추면 봉투가 사라져!",
  "spotlight-miss": "못 맞추면 봉투가 찢어져.",
};

type MnistGameTutorialProps = {
  step: MnistGameTutorialStep;
  canvasRef: RefObject<HTMLDivElement | null>;
  predictionRef: RefObject<HTMLDivElement | null>;
  confidenceRef: RefObject<HTMLSpanElement | null>;
  skyRef: RefObject<HTMLDivElement | null>;
  onNext: () => void;
  onSkip: () => void;
};

const SUCCESS_FRAMES = [
  envelopeIdleSrc,
  envelopeIdleSrc,
  envelopeOpen1Src,
  envelopeOpen2Src,
  envelopeOpen3Src,
];

const MISS_FRAMES = [
  envelopeIdleSrc,
  envelopeIdleSrc,
  envelopeTorn1Src,
  envelopeTorn2Src,
  envelopeTorn3Src,
];

const DEMO_FRAME_MS = 360;

function TutorialCutout({
  targetRef,
  inflate = 0,
}: {
  targetRef: RefObject<HTMLElement | null>;
  inflate?: number;
}) {
  const [rect, setRect] = useState<DOMRect | null>(null);

  useLayoutEffect(() => {
    const updateRect = () => {
      const el = targetRef.current;
      if (el) setRect(el.getBoundingClientRect());
    };
    updateRect();
    window.addEventListener("resize", updateRect);
    return () => window.removeEventListener("resize", updateRect);
  }, [targetRef]);

  if (!rect) return null;

  return (
    <div
      className="mnist-game-tutorial-cutout"
      style={{
        top: rect.top - inflate,
        left: rect.left - inflate,
        width: rect.width + inflate * 2,
        height: rect.height + inflate * 2,
      }}
      aria-hidden="true"
    />
  );
}

function DemoEnvelope({
  variant,
  skyRef,
}: {
  variant: "success" | "miss";
  skyRef: RefObject<HTMLDivElement | null>;
}) {
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [frame, setFrame] = useState(0);
  const frames = variant === "success" ? SUCCESS_FRAMES : MISS_FRAMES;

  useLayoutEffect(() => {
    const update = () => {
      const el = skyRef.current;
      if (el) setRect(el.getBoundingClientRect());
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [skyRef]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFrame(0);
    const interval = setInterval(() => {
      setFrame((f) => (f + 1) % frames.length);
    }, DEMO_FRAME_MS);
    return () => clearInterval(interval);
  }, [variant, frames.length]);

  if (!rect) return null;

  const size = 120;
  return (
    <img
      src={frames[frame]}
      alt=""
      aria-hidden="true"
      className="mnist-game-tutorial-demo-envelope"
      style={{
        top: rect.top + rect.height / 2 - size / 2,
        left: rect.left + rect.width / 2 - size / 2,
        width: size,
        height: size,
      }}
    />
  );
}

export default function MnistGameTutorial({
  step,
  canvasRef,
  predictionRef,
  confidenceRef,
  skyRef,
  onNext,
  onSkip,
}: MnistGameTutorialProps) {
  const isIntro = step.startsWith("intro");
  const isLastStep =
    step === MNIST_GAME_TUTORIAL_STEPS[MNIST_GAME_TUTORIAL_STEPS.length - 1];

  let targetRef: RefObject<HTMLElement | null> | null = null;
  if (step === "spotlight-canvas") targetRef = canvasRef;
  else if (step === "spotlight-prediction") targetRef = predictionRef;
  else if (step === "spotlight-confidence") targetRef = confidenceRef;
  else if (step === "spotlight-success" || step === "spotlight-miss")
    targetRef = skyRef;

  const overlay = (
    <>
      {isIntro && (
        <div className="mnist-game-tutorial-dim" aria-hidden="true" />
      )}
      {targetRef && (
        <TutorialCutout
          targetRef={targetRef}
          inflate={step === "spotlight-confidence" ? 18 : 0}
        />
      )}
      {step === "spotlight-success" && (
        <DemoEnvelope variant="success" skyRef={skyRef} />
      )}
      {step === "spotlight-miss" && (
        <DemoEnvelope variant="miss" skyRef={skyRef} />
      )}

      <div
        className={`mnist-game-tutorial-bubble${isIntro ? " is-intro" : " is-bottom"}`}
        role="dialog"
        aria-modal="true"
        aria-label="게임 안내"
      >
        <button
          type="button"
          className="mnist-game-tutorial-skip"
          onClick={onSkip}
        >
          건너뛰기
        </button>
        <img className="mnist-game-tutorial-avatar" src={aiIdleSrc} alt="" />
        <div className="mnist-game-tutorial-bubble-body">
          <strong className="mnist-game-tutorial-speaker">아이</strong>
          <p className="mnist-game-tutorial-text">{STEP_TEXT[step]}</p>
        </div>
        <button
          type="button"
          className="mnist-game-tutorial-next"
          onClick={onNext}
        >
          {isLastStep ? "시작!" : "다음"}
        </button>
      </div>
    </>
  );

  if (typeof document === "undefined") return overlay;
  return createPortal(overlay, document.body);
}
