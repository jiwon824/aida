import { describe, expect, it } from "vitest";

import {
  advanceMnistStoryExperienceState,
  createInitialMnistStoryExperienceState,
  getMnistStoryExperienceCoachingDialogue,
  createMnistStoryExperienceTestDigits,
  getMnistStoryExperienceCoachingMessage,
  getMnistStoryExperienceCharacterReaction,
  getMnistStoryExperienceCollectionSummary,
  getMnistStoryExperienceProgressLabel,
  getMnistStoryExperienceScriptedPrediction,
  getMnistStoryExperienceDigitFontClass,
  getMnistStoryExperienceRewardSlotLabel,
  getMnistStoryExperienceStepContent,
  getMnistStoryExperienceTotalProgress,
  getMnistStoryExperienceVerdict,
  getNextMnistStoryExperienceStep,
  getMnistStoryDigitCompletionPreviewState,
  hasNextMnistStoryExperienceTest,
  isMnistStoryDigitCompletionSample,
} from "./mnistStoryExperience";

const CARD_SAVE_LABEL = "손글씨 숫자 카드 저장";
const AI_TRAIN_LABEL = "AI 학습 시작";
const AI_SHOW_LABEL = "AI에게 보여주기";
const NEXT_LABEL = "다음";

const FIXED_TEST_DIGITS = [3, 2, 7];

describe("mnistStoryExperience", () => {
  it("starts by collecting three cards for digit 0", () => {
    const state = createInitialMnistStoryExperienceState();

    expect(state).toMatchObject({
      step: "collect-cards",
      targetDigit: 0,
      collectedCount: 0,
      requiredCount: 3,
      currentDigitIndex: 0,
      predictedDigit: null,
      testDigits: expect.arrayContaining([3]),
      testIndex: 0,
    });
    expect(state.testDigits).toHaveLength(3);
  });

  it("moves through collection and final test steps in story order", () => {
    expect(getNextMnistStoryExperienceStep("collect-cards")).toBe(
      "ready-to-train",
    );
    expect(getNextMnistStoryExperienceStep("ready-to-train")).toBe(
      "augmenting",
    );
    expect(getNextMnistStoryExperienceStep("augmenting")).toBe("test-draw");
    expect(getNextMnistStoryExperienceStep("test-draw")).toBe("test-result");
    expect(getNextMnistStoryExperienceStep("test-result")).toBe("complete");
    expect(getNextMnistStoryExperienceStep("complete")).toBe("complete");
  });

  it("keeps the final test result as a simple next action", () => {
    expect(getMnistStoryExperienceStepContent("test-result")).toMatchObject({
      missionTitle: "",
      missionHint: "",
      actionLabel: NEXT_LABEL,
    });
  });

  it("keeps the final test drawing mission action-focused", () => {
    expect(getMnistStoryExperienceStepContent("test-draw")).toMatchObject({
      missionTitle: "",
      missionHint: "",
      actionLabel: AI_SHOW_LABEL,
    });
  });

  it("returns the target digit as verdict at final test result", () => {
    expect(getMnistStoryExperienceVerdict("test-result", 3, 7)).toBe(7);
  });

  it("returns no verdict outside of result steps", () => {
    expect(getMnistStoryExperienceVerdict("collect-cards", 3, null)).toBeNull();
    expect(
      getMnistStoryExperienceVerdict("ready-to-train", 3, null),
    ).toBeNull();
    expect(getMnistStoryExperienceVerdict("augmenting", 3, null)).toBeNull();
    expect(getMnistStoryExperienceVerdict("test-draw", 3, null)).toBeNull();
    expect(getMnistStoryExperienceVerdict("complete", 3, null)).toBeNull();
  });

  it("collects three cards for each digit before moving to the next digit", () => {
    const collecting = createInitialMnistStoryExperienceState();

    const first = advanceMnistStoryExperienceState(collecting);
    const second = advanceMnistStoryExperienceState(first);
    const third = advanceMnistStoryExperienceState(second);

    expect([first.collectedCount, second.collectedCount]).toEqual([1, 2]);
    expect(third.step).toBe("collect-cards");
    expect(third.targetDigit).toBe(1);
    expect(third.currentDigitIndex).toBe(1);
    expect(third.collectedCount).toBe(0);
  });

  it("can preview the completed digit before advancing to the next digit", () => {
    const collectingLastCard = {
      ...createInitialMnistStoryExperienceState(),
      targetDigit: 2,
      currentDigitIndex: 2,
      collectedCount: 2,
    };

    expect(isMnistStoryDigitCompletionSample(collectingLastCard)).toBe(true);
    expect(getMnistStoryDigitCompletionPreviewState(collectingLastCard)).toMatchObject({
      step: "collect-cards",
      targetDigit: 2,
      currentDigitIndex: 2,
      collectedCount: 3,
    });

    const nextDigit = advanceMnistStoryExperienceState(collectingLastCard);
    expect(nextDigit).toMatchObject({
      step: "collect-cards",
      targetDigit: 3,
      currentDigitIndex: 3,
      collectedCount: 0,
    });
  });

  it("waits for the learner to start AI training after collecting all ten digits three times", () => {
    let state = createInitialMnistStoryExperienceState();

    for (let count = 0; count < 30; count += 1) {
      state = advanceMnistStoryExperienceState(state);
    }

    expect(state.step).toBe("ready-to-train");
    expect(state.testIndex).toBe(0);
  });

  it("summarizes the full story collection policy as thirty direct cards by default", () => {
    const state = createInitialMnistStoryExperienceState();

    expect(getMnistStoryExperienceCollectionSummary(state)).toEqual({
      mode: "full",
      digitCount: 10,
      requiredPerDigit: 3,
      directSampleCount: 30,
      totalSampleCount: 30,
      autoGeneratedSampleCount: 0,
    });
  });

  it("starts augmentation after the learner confirms AI training", () => {
    const state = advanceMnistStoryExperienceState({
      ...createInitialMnistStoryExperienceState(),
      step: "ready-to-train",
    });

    expect(state.step).toBe("augmenting");
  });

  it("moves from augmentation into the first final test digit", () => {
    const state = advanceMnistStoryExperienceState({
      ...createInitialMnistStoryExperienceState(),
      step: "augmenting",
    });

    expect(state.step).toBe("test-draw");
    expect(state.targetDigit).toBe(3);
    expect(state.testIndex).toBe(0);
  });

  it("frames collection as digit example cards for the AI to learn from", () => {
    expect(getMnistStoryExperienceStepContent("collect-cards")).toMatchObject({
      missionTitle: "",
      missionHint: "",
      actionLabel: CARD_SAVE_LABEL,
    });
  });

  it("frames the training confirmation as a clear AI learning action", () => {
    expect(getMnistStoryExperienceStepContent("ready-to-train")).toMatchObject({
      missionTitle: "",
      missionHint: "",
      actionLabel: AI_TRAIN_LABEL,
    });
  });

  it("marks empty card slots as unknown until the target digit card is saved", () => {
    expect(getMnistStoryExperienceRewardSlotLabel(false, 0, 3)).toBe("?");
    expect(getMnistStoryExperienceRewardSlotLabel(true, 1, 3)).toBe("3");
  });

  it("shows collection progress only while gathering cards", () => {
    expect(
      getMnistStoryExperienceProgressLabel({
        ...createInitialMnistStoryExperienceState(),
        step: "collect-cards",
        collectedCount: 2,
      }),
    ).toBe("0 카드 2/3");
    expect(
      getMnistStoryExperienceProgressLabel({
        ...createInitialMnistStoryExperienceState(),
        step: "test-draw",
      }),
    ).toBeNull();
  });

  it("uses HakgyoansimNalgae for the first digit 0 sample and rotates handwriting fonts after it", () => {
    const initialState = createInitialMnistStoryExperienceState();
    const secondZeroSample = advanceMnistStoryExperienceState(initialState);
    const digitOneFirstSample = advanceMnistStoryExperienceState(
      advanceMnistStoryExperienceState(secondZeroSample),
    );

    expect(getMnistStoryExperienceDigitFontClass(initialState)).toBe(
      "mnist-story-digit-font-school-wing",
    );
    expect(getMnistStoryExperienceDigitFontClass(secondZeroSample)).toBe(
      "mnist-story-digit-font-ongleip",
    );
    expect(getMnistStoryExperienceDigitFontClass(digitOneFirstSample)).toBe(
      "mnist-story-digit-font-school-wing",
    );
  });

  it("tracks total collection progress toward the next card goal", () => {
    const initial = createInitialMnistStoryExperienceState();
    expect(getMnistStoryExperienceTotalProgress(initial)).toEqual({
      collected: 0,
      goal: 30,
    });

    const afterThree = advanceMnistStoryExperienceState(
      advanceMnistStoryExperienceState(
        advanceMnistStoryExperienceState(initial),
      ),
    );
    expect(getMnistStoryExperienceTotalProgress(afterThree)).toEqual({
      collected: 3,
      goal: 30,
    });
  });

  it("keeps total progress complete on the training-ready step", () => {
    let state = createInitialMnistStoryExperienceState();

    for (let count = 0; count < 30; count += 1) {
      state = advanceMnistStoryExperienceState(state);
    }

    expect(state.step).toBe("ready-to-train");
    expect(getMnistStoryExperienceTotalProgress(state)).toEqual({
      collected: 30,
      goal: 50,
    });
  });

  it("returns null total progress outside of collection and training-ready steps", () => {
    const state = {
      ...createInitialMnistStoryExperienceState(),
      step: "ready-to-train" as const,
    };
    const testState = { ...state, step: "test-draw" as const };
    expect(getMnistStoryExperienceTotalProgress(testState)).toBeNull();
  });

  it("uses direct writing guidance only for the first digit collection slots", () => {
    const base = createInitialMnistStoryExperienceState();
    expect(
      getMnistStoryExperienceCoachingMessage({ ...base, collectedCount: 0 }),
    ).toBe("화면에 나온 숫자를 보고 손글씨로 써보자.");
    expect(
      getMnistStoryExperienceCoachingMessage({ ...base, collectedCount: 1 }),
    ).toBe("같은 0도 조금 다른 모양으로 써보면 좋아.");
    expect(
      getMnistStoryExperienceCoachingMessage({ ...base, collectedCount: 2 }),
    ).toBe("이번엔 예시 없이, 내 손글씨로 써보자.");
  });

  it("changes coaching after digit zero so the guide does not repeat the same instruction", () => {
    const base = {
      ...createInitialMnistStoryExperienceState(),
      targetDigit: 1,
      currentDigitIndex: 1,
    };

    expect(
      getMnistStoryExperienceCoachingMessage({ ...base, collectedCount: 0 }),
    ).toBe("이번 숫자는 1이야. 손글씨 숫자 카드를 만들어보자.");
    expect(
      getMnistStoryExperienceCoachingMessage({ ...base, collectedCount: 1 }),
    ).toBe("같은 1도 사람마다 모양이 조금씩 달라.");
    expect(
      getMnistStoryExperienceCoachingMessage({ ...base, collectedCount: 2 }),
    ).toBe("이번엔 예시 없이, 내 손글씨 1을 보여주자.");
  });

  it("includes the player nickname in the third-card coaching message when provided", () => {
    const base = {
      ...createInitialMnistStoryExperienceState(),
      targetDigit: 7,
      currentDigitIndex: 7,
    };
    expect(
      getMnistStoryExperienceCoachingMessage(
        { ...base, collectedCount: 2 },
        "혜진",
      ),
    ).toBe("이번엔 예시 없이, 혜진의 손글씨 7을 보여주자.");
  });

  it("keeps the digit zero tutorial dialogue on the child speaker", () => {
    const base = createInitialMnistStoryExperienceState();
    const nextDigitBase = {
      ...base,
      targetDigit: 2,
      currentDigitIndex: 2,
    };

    expect(
      getMnistStoryExperienceCoachingDialogue({ ...base, collectedCount: 0 })
        ?.speaker,
    ).toBe("아이");
    expect(
      getMnistStoryExperienceCoachingDialogue({ ...base, collectedCount: 1 })
        ?.speaker,
    ).toBe("아이");
    expect(
      getMnistStoryExperienceCoachingDialogue({ ...base, collectedCount: 2 })
        ?.speaker,
    ).toBe("아이");
    expect(
      getMnistStoryExperienceCoachingDialogue({
        ...nextDigitBase,
        collectedCount: 0,
      }),
    ).toEqual({
      speaker: "아이",
      message: "이번 숫자는 2이야. 손글씨 숫자 카드를 만들어보자.",
    });
    expect(
      getMnistStoryExperienceCoachingDialogue({
        ...nextDigitBase,
        collectedCount: 1,
      }),
    ).toEqual({
      speaker: "워니",
      message: "오, 같은 숫자인데 모양이 조금 다르다!",
    });
    expect(
      getMnistStoryExperienceCoachingDialogue(
        { ...nextDigitBase, collectedCount: 2 },
        "혜진",
      ),
    ).toEqual({
      speaker: "아이",
      message: "이번엔 예시 없이, 혜진의 손글씨 2을 보여주자.",
    });
  });

  it("uses child coaching dialogue to start AI training after all cards are collected", () => {
    const ready = {
      ...createInitialMnistStoryExperienceState(),
      step: "ready-to-train" as const,
      targetDigit: 9,
      currentDigitIndex: 9,
      collectedCount: 3,
    };

    expect(getMnistStoryExperienceCoachingDialogue(ready)).toEqual({
      speaker: "아이",
      message: "이제 AI 학습 시작 버튼을 눌러서, 우체국 AI가 숫자 카드를 배워보게 하자!",
    });
  });

  it("uses character reactions during the repeated final handwritten tests", () => {
    const testing = {
      ...createInitialMnistStoryExperienceState(),
      step: "test-draw" as const,
      targetDigit: 3,
      currentDigitIndex: 9,
      collectedCount: 3,
    };
    const result = {
      ...testing,
      step: "test-result" as const,
      predictedDigit: 3,
    };

    expect(getMnistStoryExperienceCoachingDialogue(testing)).toBeNull();
    expect(getMnistStoryExperienceCharacterReaction(testing)).toEqual({
      speaker: "아이",
      message: "회색 3을 따라 써보자.",
    });
    expect(getMnistStoryExperienceCharacterReaction(result)).toEqual({
      speaker: "우체국 AI",
      message: "이건 3입니다",
    });
  });

  it("uses short character reactions for repeated digit collection after the tutorial digit", () => {
    const base = createInitialMnistStoryExperienceState();
    const digitTwoBase = {
      ...base,
      targetDigit: 2,
      currentDigitIndex: 2,
    };
    const digitSevenBase = {
      ...base,
      targetDigit: 7,
      currentDigitIndex: 7,
    };
    const digitNineBase = {
      ...base,
      targetDigit: 9,
      currentDigitIndex: 9,
    };

    expect(
      getMnistStoryExperienceCharacterReaction({ ...base, collectedCount: 1 }),
    ).toBeNull();
    expect(
      getMnistStoryExperienceCharacterReaction({
        ...digitTwoBase,
        collectedCount: 0,
      }),
    ).toEqual({
      speaker: "워니",
      message: "이번엔 2 차례야!",
    });
    expect(
      getMnistStoryExperienceCharacterReaction({
        ...digitSevenBase,
        collectedCount: 0,
      }),
    ).toEqual({
      speaker: "워니",
      message: "7 카드도 시작해보자!",
    });
    expect(
      getMnistStoryExperienceCharacterReaction({
        ...digitTwoBase,
        collectedCount: 1,
      }),
    ).toEqual({
      speaker: "워니",
      message: "오, 같은 숫자인데 모양이 다르다!",
    });
    expect(
      getMnistStoryExperienceCharacterReaction({
        ...digitNineBase,
        collectedCount: 1,
      }),
    ).toEqual({
      speaker: "워니",
      message: "좋아, 카드가 하나 더 쌓였어!",
    });
    expect(
      getMnistStoryExperienceCharacterReaction(
        { ...digitTwoBase, collectedCount: 2 },
        "혜진",
      ),
    ).toEqual({
      speaker: "워니",
      message: "혜진, 손글씨 카드네!",
    });
    expect(
      getMnistStoryExperienceCharacterReaction(
        { ...digitSevenBase, collectedCount: 2 },
        "혜진",
      ),
    ).toEqual({
      speaker: "워니",
      message: "혜진, 세 번째 카드까지 모았다!",
    });
  });

  it("uses the child instead of Wonni at selected checkpoints", () => {
    const base = createInitialMnistStoryExperienceState();

    expect(
      getMnistStoryExperienceCharacterReaction({
        ...base,
        targetDigit: 5,
        currentDigitIndex: 5,
        collectedCount: 0,
      }),
    ).toEqual({
      speaker: "아이",
      message: "AI는 숫자를 외우지 않고 모양 단서를 봐.",
    });
    expect(
      getMnistStoryExperienceCharacterReaction({
        ...base,
        targetDigit: 5,
        currentDigitIndex: 5,
        collectedCount: 1,
      }),
    ).toEqual({
      speaker: "아이",
      message: "비슷한 모양은 AI도 헷갈릴 수 있어.",
    });
    expect(
      getMnistStoryExperienceCharacterReaction({
        ...base,
        targetDigit: 5,
        currentDigitIndex: 5,
        collectedCount: 2,
      }),
    ).toEqual({
      speaker: "아이",
      message: "그래서 AI의 답은 사람이 확인해야 해.",
    });
    expect(
      getMnistStoryExperienceCharacterReaction({
        ...base,
        targetDigit: 7,
        currentDigitIndex: 7,
        collectedCount: 0,
      }),
    ).toEqual({
      speaker: "워니",
      message: "7 카드도 시작해보자!",
    });
    expect(
      getMnistStoryExperienceCharacterReaction({
        ...base,
        targetDigit: 9,
        currentDigitIndex: 9,
        collectedCount: 2,
      }),
    ).toEqual({
      speaker: "워니",
      message: "이제 다 왔어, 마지막 숫자야!",
    });
  });

  it("returns null coaching message outside of card collection", () => {
    const state = {
      ...createInitialMnistStoryExperienceState(),
      step: "test-draw" as const,
    };
    expect(getMnistStoryExperienceCoachingMessage(state)).toBeNull();
  });

  it("creates a digit 3 test followed by two extra random digits without duplicates", () => {
    expect(createMnistStoryExperienceTestDigits(() => 0.99)).toEqual([3, 9, 8]);
  });

  it("completes after one final test by default and leaves extra tests optional", () => {
    let state = {
      ...createInitialMnistStoryExperienceState(),
      testDigits: FIXED_TEST_DIGITS,
    };

    for (let count = 0; count < 30; count += 1) {
      state = advanceMnistStoryExperienceState(state);
    }

    expect(state.testDigits).toHaveLength(3);
    expect(state.testDigits[0]).toBe(3);

    const completeAfterFirstResult = advanceMnistStoryExperienceState({
      ...state,
      step: "test-result",
    });
    expect(completeAfterFirstResult.step).toBe("complete");
    expect(hasNextMnistStoryExperienceTest({ ...state, step: "test-result" })).toBe(true);

    const firstResult = advanceMnistStoryExperienceState({
      ...state,
      step: "test-result",
    }, { continueExtraTest: true });
    expect(firstResult.step).toBe("test-draw");
    expect(firstResult.targetDigit).toBe(state.testDigits[1]);
    expect(firstResult.testIndex).toBe(1);

    const secondResult = advanceMnistStoryExperienceState({
      ...firstResult,
      step: "test-result",
    }, { continueExtraTest: true });
    expect(secondResult.step).toBe("test-draw");
    expect(secondResult.targetDigit).toBe(state.testDigits[2]);
    expect(secondResult.testIndex).toBe(2);
    expect(hasNextMnistStoryExperienceTest({ ...secondResult, step: "test-result" })).toBe(false);

    const complete = advanceMnistStoryExperienceState({
      ...secondResult,
      step: "test-result",
    }, { continueExtraTest: true });
    expect(complete.step).toBe("complete");
  });

  it("scripts final test predictions as correct, wrong, then correct", () => {
    const testing = {
      ...createInitialMnistStoryExperienceState(),
      step: "test-draw" as const,
      targetDigit: 3,
      testDigits: FIXED_TEST_DIGITS,
    };

    const firstResult = advanceMnistStoryExperienceState(testing, {
      predictedDigit: getMnistStoryExperienceScriptedPrediction(testing, 5),
    });
    const secondTest = { ...testing, targetDigit: 2, testIndex: 1 };
    const secondResult = advanceMnistStoryExperienceState(secondTest, {
      predictedDigit: getMnistStoryExperienceScriptedPrediction(secondTest, 2),
    });
    const thirdTest = { ...testing, targetDigit: 7, testIndex: 2 };
    const thirdResult = advanceMnistStoryExperienceState(thirdTest, {
      predictedDigit: getMnistStoryExperienceScriptedPrediction(thirdTest, 5),
    });

    expect(firstResult.step).toBe("test-result");
    expect(firstResult.predictedDigit).toBe(3);
    expect(secondResult.predictedDigit).toBe(3);
    expect(secondResult.predictedDigit).not.toBe(secondResult.targetDigit);
    expect(thirdResult.predictedDigit).toBe(7);
    expect(
      getMnistStoryExperienceVerdict(
        firstResult.step,
        firstResult.targetDigit,
        firstResult.predictedDigit,
      ),
    ).toBe(3);
  });
});
