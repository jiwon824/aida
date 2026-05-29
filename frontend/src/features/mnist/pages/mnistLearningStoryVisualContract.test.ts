import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

const pageSource = readFileSync(
  "src/features/mnist/pages/MnistPage.tsx",
  "utf8",
);
const css = readFileSync("src/features/mnist/pages/mnist.css", "utf8").replace(
  /\r\n/g,
  "\n",
);
const storyCss = readFileSync(
  "src/features/story/mnist/story-mnist.css",
  "utf8",
).replace(/\r\n/g, "\n");
const appCss = readFileSync("src/index.css", "utf8").replace(/\r\n/g, "\n");
const modeSelectSource = readFileSync(
  "src/features/mnist/components/MnistModeSelectScreen.tsx",
  "utf8",
);

function cssBlock(source: string, selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = source.match(
    new RegExp(`(?:^|\\n)${escaped}\\s*\\{(?<body>[^}]*)\\}`),
  );

  return match?.groups?.body ?? "";
}

function cssBlocks(source: string, selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const matches = source.matchAll(
    new RegExp(`(?:^|\\n)${escaped}\\s*\\{(?<body>[^}]*)\\}`, "g"),
  );

  return Array.from(matches, (match) => match.groups?.body ?? "").join("\n");
}

describe("MNIST learning story visual contract", () => {
  it("keeps mode guide layout stable and available without hover", () => {
    const guideTabsBlock = cssBlock(css, ".mnist-mode-guide-tabs");
    const guideTabsButtonBlock = cssBlock(css, ".mnist-mode-guide-tabs button");
    const guideBubbleBlock = cssBlock(css, ".mnist-mode-guide-bubble");

    expect(modeSelectSource).toContain("mnist-mode-guide-tabs");
    expect(modeSelectSource).toContain("설명 보기");
    expect(modeSelectSource).toContain(
      "손글씨 카드를 다시 모아 AI가 헷갈리는 숫자를 고쳐.",
    );
    expect(modeSelectSource).toContain(
      "AI를 다시 학습시키고, 더 잘 읽는지 확인해.",
    );
    expect(guideTabsBlock).toContain("display: grid");
    expect(guideTabsBlock).toContain(
      "grid-template-columns: repeat(3, minmax(0, 1fr))",
    );
    expect(guideTabsBlock).toContain("gap: clamp(14px, 2vw, 24px)");
    expect(guideTabsBlock).toContain("width: 100%");
    expect(guideTabsButtonBlock).toContain("width: 100%");
    expect(guideBubbleBlock).toContain("height:");
    expect(guideBubbleBlock).toContain("box-sizing: border-box");
    expect(guideBubbleBlock).toContain("overflow: hidden");
  });

  it("keeps mode card labels away from the dashed card border", () => {
    const cardBlocks = cssBlocks(css, ".mnist-mode-card");
    const cardFrontBlock = cssBlock(css, ".mnist-mode-card-front");
    const cardFrontBeforeBlock = cssBlock(
      css,
      ".mnist-mode-card-front::before",
    );
    const cardTitleBlock = cssBlock(css, ".mnist-mode-card-title");

    expect(cardBlocks).toContain("min-height: clamp(210px, 24dvh, 250px)");
    expect(cardFrontBlock).toContain("padding: clamp(22px, 2.5vw, 34px)");
    expect(cardFrontBeforeBlock).toContain("inset: clamp(14px, 1.5vw, 20px)");
    expect(cardTitleBlock).toContain("padding-inline: clamp(10px, 1vw, 16px)");
  });

  it("maps the normal MNIST learning stages to story surface classes", () => {
    expect(pageSource).toContain(
      'mnist-layout-story-${showStoryPrelude || showStoryUpgradePrelude || showBaselineExplanation || showChallengePrelude ? "prelude" : currentStage}',
    );
    expect(pageSource).toContain("mnist-story-collect-board");
    expect(pageSource).toContain("mnist-story-train-screen");
    expect(pageSource).toContain("mnist-story-result-screen");
  });

  it("uses the story ready-to-train scene for the first tutorial training step", () => {
    expect(pageSource).toContain("createMnistStoryTrainingInitialState");
    expect(pageSource).toContain("pendingStoryTrainSummaryRef");
    expect(pageSource).toContain(
      'currentMode === "tutorial" && currentStage === "train-round1"',
    );
    expect(pageSource).toContain("storyTrainingInitialState");
    expect(pageSource).toContain("initialState={storyTrainingInitialState}");
    expect(pageSource).not.toContain(
      "initialState={createMnistStoryTrainingInitialState()}",
    );
    expect(pageSource).toContain('nextState.step === "test-draw"');
    expect(pageSource).toContain("fireMnistReadyConfetti");
    expect(pageSource).toContain("shouldCelebrateStoryTrainRef.current = true");
    expect(pageSource).toContain(
      "showStoryTrainReadyCheer && shouldCelebrateStoryTrainRef.current",
    );
    expect(pageSource).toContain("is-story-train-ready");
    expect(pageSource).toContain("story-mnist-ready-cheer");
  });

  it("centers the first tutorial training celebration and augmentation scenes on the MNIST learning page", () => {
    const readyLayerBlock = cssBlock(
      css,
      ".mnist-layout-story .story-mnist-interaction-layer.is-story-train-ready",
    );
    const readyCheerBlock = cssBlock(
      css,
      ".mnist-layout-story .story-mnist-interaction-layer.is-story-train-ready .story-mnist-ready-cheer",
    );
    const readyExperienceBlock = cssBlock(
      css,
      ".mnist-layout-story .story-mnist-interaction-layer.is-story-train-ready .mnist-story-experience",
    );
    const readyGuideBlock = cssBlock(
      css,
      ".mnist-layout-story .story-mnist-interaction-layer.is-story-train-ready .mnist-story-guide",
    );
    const augmentingLayerBlock = cssBlock(
      css,
      ".mnist-layout-story .story-mnist-interaction-layer:has(.mnist-story-experience.augmenting)",
    );
    const augmentingBlock = cssBlock(
      css,
      ".mnist-layout-story .story-mnist-interaction-layer .mnist-story-experience.augmenting",
    );
    const augmentFullscreenBlock = cssBlock(
      css,
      ".mnist-layout-story .story-mnist-interaction-layer .mnist-story-experience.augmenting .mnist-story-augment-fullscreen",
    );

    expect(pageSource).toContain(
      'currentMode === "tutorial" && currentStage === "train-round1"',
    );
    expect(pageSource).toContain("onTrainSamples={async (samples) =>");
    expect(pageSource).not.toContain(
      'showStoryAugmentingScene ? "is-story-augmenting" : ""',
    );
    expect(readyLayerBlock).toContain("place-items: center");
    expect(readyCheerBlock).toContain("top: 50%");
    expect(readyCheerBlock).toContain("left: 34%");
    expect(readyCheerBlock).not.toContain("left: 50%");
    expect(readyCheerBlock).toContain("transform: translate(-50%, -50%)");
    expect(readyExperienceBlock).not.toContain("translateY(");
    expect(readyGuideBlock).not.toContain("translateY(");
    expect(augmentingLayerBlock).toContain("place-items: center");
    expect(augmentingLayerBlock).not.toContain(
      "bottom: clamp(72px, 10dvh, 120px)",
    );
    expect(augmentingLayerBlock).not.toContain("align-items: end");
    expect(augmentingBlock).toContain("align-self: center");
    expect(augmentingBlock).not.toContain("transform: translateY(");
    expect(augmentFullscreenBlock).not.toContain("transform: translateY(");
  });

  it("reserves the challenge training progress slot before the bar appears", () => {
    const trainSource = readFileSync(
      "src/features/mnist/components/MnistTrainScreen.tsx",
      "utf8",
    );
    const overlaySource = trainSource.slice(
      trainSource.indexOf('className={`mnist-train-challenge-overlay'),
      trainSource.indexOf("{trainState === 'done' && summary && ("),
    );
    const reservedProgressBlock = cssBlock(
      css,
      ".mnist-train-challenge-overlay-progress.is-reserved",
    );

    expect(trainSource).toContain("' is-reserved'");
    expect(overlaySource).not.toContain("{trainState === 'training' && (");
    expect(reservedProgressBlock).toContain("visibility: hidden");
    expect(reservedProgressBlock).toContain("animation: none");
  });

  it("brings the story final-test character bubble into the first tutorial training test", () => {
    const focusedGuideReactionBlock = cssBlock(
      storyCss,
      ".story-mnist-interaction-layer .mnist-story-experience.focused-test .mnist-story-guide-reaction",
    );
    const focusedGuideImageBlock = cssBlock(
      storyCss,
      ".story-mnist-interaction-layer .mnist-story-experience.focused-test .mnist-story-guide-reaction img",
    );
    const focusedGuideBubbleBlock = cssBlock(
      storyCss,
      ".story-mnist-interaction-layer .mnist-story-experience.focused-test .mnist-story-guide-reaction-bubble",
    );

    expect(pageSource).toContain("renderMnistStoryTrainingGuideReaction");
    expect(pageSource).toContain(
      "const [isStoryTrainingPredicting, setIsStoryTrainingPredicting] =",
    );
    expect(pageSource).toContain(
      "const storyTrainingReaction = getMnistStoryExperienceCharacterReaction(",
    );
    expect(pageSource).toContain(
      "guideReactionSlot={renderMnistStoryTrainingGuideReaction(",
    );
    expect(pageSource).toContain(
      "onPredictingChange={setIsStoryTrainingPredicting}",
    );
    expect(pageSource).toContain("guideChildPointLeftSrc");
    expect(pageSource).toContain("mnist-story-guide-reaction");
    expect(pageSource).toContain("mnist-story-postoffice-ai");
    expect(pageSource).toContain("mnist-story-postoffice-bubble");
    expect(pageSource).toContain("const spriteState = isPredicting");
    expect(pageSource).toContain('"is-scanning"');
    expect(pageSource).toContain("postOfficeBotIdleFrames");
    expect(pageSource).not.toContain(": [postOfficeBotPixelIdle1Src]");
    expect(pageSource).toContain(
      "AI는 ${state.predictedDigit ?? state.targetDigit}로 읽었어.",
    );
    expect(focusedGuideReactionBlock).toContain("min-height: 190px");
    expect(focusedGuideImageBlock).toContain("bottom: 0");
    expect(focusedGuideImageBlock).toContain("left: 0");
    expect(focusedGuideBubbleBlock).toContain("bottom: 136px");
  });

  it("returns to the MNIST learning home after the first tutorial story training test", () => {
    expect(pageSource).toContain("function finishStoryTutorialTraining");
    expect(pageSource).toContain("storage.setTrainSummary(1, summary)");
    expect(pageSource).toContain('storage.setCurrentStage("baseline-test")');
    expect(pageSource).toContain('setCurrentStage("baseline-test")');
    expect(pageSource).toContain("replaceToModeSelect()");
    expect(pageSource).toContain("finishStoryTutorialTraining(summary)");
  });

  it("shows an upgrade choice prelude after the third story training test", () => {
    expect(pageSource).toContain("showStoryUpgradePrelude");
    expect(pageSource).toContain("MnistStoryUpgradePreludeScreen");
    expect(pageSource).toContain("MNIST_STORY_UPGRADE_PRELUDE_DIALOGUES");
    expect(pageSource).toContain("wonniIdleSrc");
    expect(pageSource).toContain("wonni-idle-1.webp");
    expect(pageSource).toContain("아직 AI가 숫자를 완벽하게 잘 맞히지는 못해.");
    expect(pageSource).toContain("업그레이드하기");
    expect(pageSource).toContain("숫자 우체국으로 돌아가기");
    expect(pageSource).toContain('enterPhase("challenge")');
    expect(pageSource).toContain('setCurrentMode("challenge")');
    expect(pageSource).toContain('setCurrentStage("collect-round2")');
    expect(pageSource).toContain('storage.setCurrentStage("collect-round2")');
    expect(pageSource).toContain(
      'useRound2Design={currentMode === "challenge"}',
    );
    expect(pageSource).toContain("setShowStoryUpgradePrelude(true)");
    expect(pageSource).toContain("setShowStoryUpgradePrelude(false)");
  });

  it("keeps the challenge API flow while presenting round-two learning components", () => {
    const collectSource = readFileSync(
      "src/features/mnist/components/MnistCollectScreen.tsx",
      "utf8",
    );
    const trainSource = readFileSync(
      "src/features/mnist/components/MnistTrainScreen.tsx",
      "utf8",
    );

    expect(collectSource).toContain("useRound2Design");
    expect(collectSource).toContain(
      "const showsChallengeChrome = isChallenge && !useRound2Design && !kioskLayout",
    );
    expect(collectSource).toContain(
      "const collectionProgressGoal = useFixedTarget ? totalTarget : nextCollectionGoal",
    );
    expect(collectSource).toContain('style={{ width: `${collectionProgressPct}%` }}');
    expect(collectSource).toContain("mnist-collect-kiosk-progress-bar");
    expect(collectSource).toContain("sourceMode: mode");
    expect(trainSource).toContain("useRound2Design");
    expect(trainSource).toContain(
      "const title = mode === 'challenge' && !useRound2Design",
    );
  });

  it("starts the first MNIST tutorial with a misconception-safe story prelude", () => {
    expect(pageSource).toContain("showStoryPrelude");
    expect(pageSource).toContain("MnistStoryPreludeScreen");
    expect(pageSource).toContain("MNIST_STORY_PRELUDE_DIALOGUES");
    expect(pageSource).toContain("setShowStoryPrelude(true)");
  });

  it("explains the baseline result before moving into data collection", () => {
    const sceneBlock = cssBlock(css, ".mnist-baseline-explanation-scene");
    const robotsBlock = cssBlock(css, ".mnist-baseline-explanation-robots");
    const labelBlock = cssBlock(css, ".mnist-baseline-explanation-label");
    const robotBlock = cssBlock(css, ".mnist-baseline-explanation-robot");

    expect(pageSource).toContain("showBaselineExplanation");
    expect(pageSource).toContain("MNIST_BASELINE_EXPLANATION_DIALOGUES");
    expect(pageSource).toContain("MnistBaselineExplanationScreen");
    expect(pageSource).toContain("postOfficeBotSuccessFrames");
    expect(pageSource).toContain("postOfficeBotFailFrames");
    expect(pageSource).toContain("맞힐 때도 있어");
    expect(pageSource).toContain("헷갈릴 때도 있어");
    expect(pageSource).toContain("setShowBaselineExplanation(true)");
    expect(pageSource).toContain("setShowBaselineExplanation(false)");
    expect(pageSource).toContain(
      "AI는 어떤 모양이 어떤 숫자인지 점점 더 잘 배우게 돼.",
    );
    expect(sceneBlock).toContain("place-items: center");
    expect(robotsBlock).toContain("grid-template-columns: repeat(2");
    expect(labelBlock).toContain("align-items: center");
    expect(labelBlock).toContain("padding: 11px 14px 7px");
    expect(robotBlock).toContain("story-mnist-postoffice-idle-breathe");
    expect(css).toContain("mnist-baseline-success-frame-a");
  });

  it("paces the MNIST prelude dialogue with a typewriter step flow", () => {
    expect(pageSource).toContain("function MnistStoryTypewriterText");
    expect(pageSource).toContain("preludeDialogueIndex");
    expect(pageSource).toContain("isDialogueComplete");
    expect(pageSource).toContain("disabled={!isDialogueComplete}");
    expect(pageSource).toContain('event.code !== "Space"');
    expect(pageSource).toContain("event.preventDefault()");
    expect(pageSource).toContain('{isLastDialogue ? "테스트해보기" : "다음"}');
    expect(pageSource).not.toContain(
      "<p>\n            우체국 AI가 일부러 틀리는 건 아니야",
    );
  });

  it("reuses the original story discovery test for the baseline MNIST test", () => {
    const sceneBlock = cssBlock(css, ".mnist-story-test-scene");
    const guideBlock = cssBlock(css, ".mnist-story-test-dialogue");
    const storyExperienceBlock = cssBlock(
      storyCss,
      ".story-mnist-discovery-story-ui .mnist-story-experience",
    );
    const storyPadBlock = cssBlock(
      storyCss,
      ".story-mnist-discovery-story-ui .mnist-story-pad",
    );
    const storyActionsBlock = cssBlock(
      storyCss,
      ".story-mnist-discovery-story-ui .mnist-story-actions",
    );
    const storyGuideBlock = cssBlock(
      storyCss,
      ".story-mnist-discovery-story-ui.write-test .story-mnist-discovery-guide",
    );
    const learningBackdropBlock = cssBlock(
      css,
      ".mnist-learning-discovery-test::before",
    );
    const learningActionsBlock = cssBlocks(
      css,
      ".mnist-learning-discovery-test .mnist-story-actions.is-visible",
    );

    expect(pageSource).not.toContain("MNIST_STORY_TEST_GUIDE_DIALOGUES");
    expect(pageSource).not.toContain("function MnistStoryTestGuide");
    expect(pageSource).toContain("MnistDiscoveryHandwritingScene");
    expect(pageSource).toContain(
      'from "@/features/story/mnist/components/MnistDiscoveryHandwritingScene"',
    );
    expect(pageSource).toContain('from "@/features/mnist/utils/mnistModel"');
    expect(pageSource).toContain('phase="write-test"');
    expect(pageSource).toContain('className="mnist-learning-discovery-test"');
    expect(pageSource).toContain("회색 3을 따라 써보자.");
    expect(pageSource).toContain("forceTargetMisread={false}");
    expect(pageSource).not.toContain("showPadExample={false}");
    expect(pageSource).toContain("alwaysShowActions");
    expect(pageSource).toContain("targetDigit={3}");
    expect(pageSource).not.toContain('phase="pad-intro"');
    expect(pageSource).not.toContain("padIntro:");
    expect(pageSource).toContain("MIN_BASELINE_TEST_COUNT = 2");
    expect(pageSource).toContain("testCount >= MIN_BASELINE_TEST_COUNT");
    expect(sceneBlock).toContain("position: relative");
    expect(sceneBlock).toContain("min-height: 0");
    expect(sceneBlock).toContain("overflow: hidden");
    expect(sceneBlock).toContain(
      "calc(clamp(144px, 20dvh, 176px) + clamp(12px, 2dvh, 22px))",
    );
    expect(guideBlock).toContain(
      "grid-template-columns: auto minmax(0, 1fr) auto",
    );
    expect(guideBlock).toContain("width: 100%");
    expect(guideBlock).toContain("min-height: clamp(144px, 20dvh, 176px)");
    expect(guideBlock).toContain("bottom: 0");
    expect(storyExperienceBlock).toContain(
      "grid-template-columns: minmax(300px, max-content) minmax(190px, 250px)",
    );
    expect(storyExperienceBlock).toContain("height: min(620px, 100%)");
    expect(storyPadBlock).toContain("width: min(330px, 100%, 42dvh)");
    expect(storyActionsBlock).toContain(
      "transform: translateY(18px) scale(0.96)",
    );
    expect(storyGuideBlock).toContain("min-height: 190px");
    expect(learningBackdropBlock).toContain("display: none");
    expect(learningActionsBlock).toContain("pointer-events: auto");
    expect(learningActionsBlock).toContain("opacity: 1");
    expect(learningActionsBlock).toContain("transform: none");
    expect(css).toContain(
      ".mnist-learning-discovery-test.write-test .mnist-story-pad",
    );
    expect(css).toContain("animation: none");
  });

  it("uses the story post office background as a full-viewport learning stage", () => {
    const layoutBlock = cssBlock(css, ".mnist-layout-story");
    const directChildBlock = cssBlock(
      css,
      ".mnist-layout-story\n  > :not(.experience-home-button):not(.mnist-learning-story-background):not(\n    .story-mnist-interaction-layer\n  )",
    );
    const backgroundBlock = cssBlock(css, ".mnist-learning-story-background");
    const overlayBlock = cssBlock(css, ".mnist-layout-story::before");

    expect(layoutBlock).toContain("box-sizing: border-box");
    expect(layoutBlock).toContain("height: 100dvh");
    expect(layoutBlock).toContain("min-height: 0");
    expect(layoutBlock).toContain("padding: clamp(24px, 4vmin, 46px)");
    expect(directChildBlock).toContain("position: relative");
    expect(directChildBlock).not.toContain(".experience-home-button");
    expect(css).not.toContain(
      ".mnist-layout-story > :not(.mnist-learning-story-background) {",
    );
    expect(css).toContain(":not(.experience-home-button)");
    expect(backgroundBlock).toContain("background-size: cover");
    expect(overlayBlock).toContain("background: rgb(0 0 0 / 72%)");
  });

  it("adopts story MNIST card, pad, and action treatment for collection and training", () => {
    const collectBlock = cssBlock(
      css,
      ".mnist-layout-story .mnist-story-collect-board",
    );
    const storyInteractionBackdropBlock = cssBlock(
      css,
      ".mnist-layout-story .story-mnist-interaction-layer::before",
    );
    const panelBlock = cssBlocks(css, ".mnist-layout-story .mnist-panel");
    const canvasShellBlock = cssBlock(
      css,
      ".mnist-layout-story .mnist-canvas-shell",
    );

    expect(pageSource).toContain("initialCollectionReaction");
    expect(pageSource).toContain(
      "\uCCAB \uBC88\uC9F8 \uC22B\uC790 0\uBD80\uD130 \uC190\uAE00\uC528 \uCE74\uB4DC\uB97C \uBAA8\uC544\uBCFC\uAC8C.",
    );
    expect(pageSource).toContain(
      "\uAC19\uC740 0\uC774\uC5B4\uB3C4 \uC0AC\uB78C\uB9C8\uB2E4 \uBAA8\uC591\uC774 \uC870\uAE08\uC529 \uB2EC\uB77C.",
    );
    expect(pageSource).toContain(
      "\uC5EC\uB7EC \uBAA8\uC591\uC744 \uBCF4\uC5EC\uC8FC\uBA74 AI\uAC00 0\uC758 \uACF5\uD1B5\uC810\uC744 \uB354 \uC798 \uBC30\uC6CC.",
    );
    expect(storyInteractionBackdropBlock).toContain("display: none");
    expect(css).toContain(
      ".mnist-layout-story .story-mnist-interaction-layer.is-story-train-ready .story-mnist-ready-cheer",
    );
    expect(css).toContain(
      ".mnist-layout-story .story-mnist-interaction-layer.is-story-train-ready .mnist-story-experience",
    );
    expect(css).toContain(
      ".mnist-layout-story .story-mnist-interaction-layer.is-story-train-ready .mnist-story-guide",
    );
    expect(collectBlock).toContain(
      "grid-template-columns: minmax(300px, 0.82fr) minmax(360px, 1fr)",
    );
    expect(panelBlock).toContain("border: 3px solid #5b3b1e");
    expect(panelBlock).toContain("background: #fff8dc");
    expect(canvasShellBlock).toContain("#fff8e8");
    expect(canvasShellBlock).toContain("box-shadow:");
    expect(css).toContain(
      ".mnist-layout-story .mnist-action-button,\n.mnist-layout-story .mnist-next-button",
    );
    expect(css).toContain("box-shadow: 0 5px 0 #8b5a24");
    expect(css).toContain(
      ".mnist-layout-story .mnist-story-train-screen .mnist-train-panel",
    );
    expect(css).toContain("animation: mnist-story-element-enter");
  });

  it("uses story dialogue and character staging for the MNIST prelude", () => {
    const preludeBlock = cssBlock(css, ".mnist-story-prelude-scene");
    const castBlock = cssBlock(css, ".mnist-story-prelude-cast");
    const dialogueBlock = cssBlock(css, ".mnist-story-prelude-dialogue");
    const skipBlock = cssBlock(css, ".mnist-story-prelude-skip");

    expect(preludeBlock).toContain("position: relative");
    expect(castBlock).toContain("grid-template-columns");
    expect(dialogueBlock).toContain("position: absolute");
    expect(dialogueBlock).toContain("bottom: 0");
    expect(skipBlock).toContain("position: absolute");
    expect(skipBlock).toContain("top: -44px");
    expect(skipBlock).toContain("right: 0");
  });

  it("keeps the global audio controls in their shared position on the MNIST game surface", () => {
    const bgmControlBlock = cssBlock(appCss, ".bgm-control");
    const sfxControlBlock = cssBlock(appCss, ".sfx-control");
    const homeButtonBlock = cssBlock(appCss, ".experience-home-button");

    expect(css).not.toContain(".app-main:has(.mnist-layout-game) .bgm-control");
    expect(css).not.toContain(".mnist-game-back-button");
    expect(homeButtonBlock).toContain("z-index: 80");
    expect(bgmControlBlock).toContain("z-index: 120");
    expect(sfxControlBlock).toContain("z-index: 120");
  });
});
