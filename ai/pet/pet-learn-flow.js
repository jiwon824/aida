import {
  initModel,
  addLabeledSample,
  trainClassifier,
  predict,
  resetSession,
} from "./ai-pet-engine.js";
import { createSplitSamples } from "./pet-dataset.js";

const STAGE = {
  BOOT: "BOOT",
  INTRO: "INTRO",
  LABELING_1: "LABELING_1",
  TRAINING_1: "TRAINING_1",
  REFLECT_1: "REFLECT_1",
  LABELING_2: "LABELING_2",
  TRAINING_2: "TRAINING_2",
  REFLECT_2: "REFLECT_2",
};

function loadImage(sample) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const paths = [`${sample.basePath}.jpg`, `${sample.basePath}.png`];
    let idx = 0;

    img.onload = () => resolve(img);
    img.onerror = () => {
      idx += 1;
      if (idx >= paths.length) {
        reject(new Error(`이미지 로드 실패: ${sample.id}`));
        return;
      }
      img.src = paths[idx];
    };
    img.src = paths[idx];
  });
}

function toLabelIndex(label) {
  return label === "dog" ? 1 : 0;
}

function calcAccuracy(results) {
  if (results.length === 0) return 0;
  const correct = results.filter((r) => r.predicted === r.actual).length;
  return Math.round((correct / results.length) * 100);
}

function compareResults(before, after) {
  const bMap = new Map(before.map((r) => [r.id, r]));
  const aMap = new Map(after.map((r) => [r.id, r]));
  let improved = 0;
  let regressed = 0;
  let unchanged = 0;
  for (const [id, prev] of bMap) {
    const next = aMap.get(id);
    if (!next) continue;
    const prevOk = prev.predicted === prev.actual;
    const nextOk = next.predicted === next.actual;
    if (!prevOk && nextOk) improved += 1;
    else if (prevOk && !nextOk) regressed += 1;
    else unchanged += 1;
  }
  return { improved, regressed, unchanged };
}

export function startPetLearnFlow() {
  const app = document.getElementById("app");
  const state = {
    stage: STAGE.BOOT,
    status: "MobileNet 로딩 중...",
    sampled: { train_stage1: [], test: [], train_stage2: [] },
    labelCursor: 0,
    currentRound: 1,
    trainEpoch: 0,
    trainTotal: 0,
    trainAcc: 0,
    resultsRound1: [],
    resultsRound2: [],
    isTraining: false,
  };

  function setStage(stage) {
    state.stage = stage;
    render();
    if (stage === STAGE.TRAINING_1) {
      void startTrainingRound1();
    }
    if (stage === STAGE.TRAINING_2) {
      void startTrainingRound2();
    }
  }

  function refresh() {
    render();
  }

  function currentRoundList() {
    return state.currentRound === 1
      ? state.sampled.train_stage1
      : state.sampled.train_stage2;
  }

  function summaryText() {
    return `train_stage1 ${state.sampled.train_stage1.length}장, test ${state.sampled.test.length}장, train_stage2 ${state.sampled.train_stage2.length}장`;
  }

  function renderThumbGrid(samples, showActual = false, showResult = false) {
    return `
      <div class="grid">
        ${samples
          .map((s) => {
            const resultClass = showResult
              ? s.predicted === s.actual
                ? "result-ok"
                : "result-ng"
              : "";
            return `
              <div class="thumb ${resultClass}">
                <img src="${s.basePath ? `${s.basePath}.jpg` : s.image}" onerror="this.onerror=null; this.src='${s.basePath ? `${s.basePath}.png` : s.image}'" />
                <small>${s.id}</small>
                ${showActual ? `<small>actual: ${s.actualLabel ?? s.actual}</small>` : ""}
                ${showResult ? `<small>pred: ${s.predicted}</small>` : ""}
                ${s.userLabel ? `<small>labeling: ${s.userLabel}</small>` : ""}
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  }

  async function runTraining(samples, epochs, trainOptions = {}) {
    const { augment = false, ...classifierOptions } = trainOptions;
    await resetSession();
    const shuffled = [...samples].sort(() => Math.random() - 0.5);
    for (const sample of shuffled) {
      if (!sample.userLabel) continue;
      const img = await loadImage(sample);
      await addLabeledSample(img, toLabelIndex(sample.userLabel), {
        weight: 1,
        augment,
      });
    }
    await trainClassifier({
      epochs,
      ...classifierOptions,
      onEpoch: ({ epoch, totalEpochs, acc }) => {
        state.trainEpoch = epoch;
        state.trainTotal = totalEpochs;
        state.trainAcc = acc;
        refresh();
      },
    });
  }

  async function runTest() {
    const results = [];
    for (const sample of state.sampled.test) {
      const img = await loadImage(sample);
      const p = await predict(img);
      results.push({
        id: sample.id,
        image: `${sample.basePath}.jpg`,
        predicted: p.label,
        actual: sample.actualLabel,
      });
    }
    return results;
  }

  async function startTrainingRound1() {
    if (state.isTraining) return;
    state.isTraining = true;
    try {
      await runTraining(state.sampled.train_stage1, 50, {
        dropout: 0.3,
        learningRate: 0.001,
        augment: true,
      });
      state.resultsRound1 = await runTest();
      state.isTraining = false;
      setStage(STAGE.REFLECT_1);
    } catch (err) {
      state.isTraining = false;
      state.status = `1차 학습 실패: ${err.message}`;
      setStage(STAGE.BOOT);
    }
  }

  async function startTrainingRound2() {
    if (state.isTraining) return;
    state.isTraining = true;
    try {
      const combined = [
        ...state.sampled.train_stage1,
        ...state.sampled.train_stage2,
      ];
      await runTraining(combined, 70, {
        dropout: 0.3,
        learningRate: 0.001,
        augment: true,
      });
      state.resultsRound2 = await runTest();
      state.isTraining = false;
      setStage(STAGE.REFLECT_2);
    } catch (err) {
      state.isTraining = false;
      state.status = `2차 학습 실패: ${err.message}`;
      setStage(STAGE.BOOT);
    }
  }

  function attachCommonHandlers() {
    document.querySelectorAll('[data-action="start-round1"]').forEach((el) => {
      el.addEventListener("click", () => {
        state.currentRound = 1;
        state.labelCursor = 0;
        setStage(STAGE.LABELING_1);
      });
    });
    document.querySelectorAll('[data-action="start-round2"]').forEach((el) => {
      el.addEventListener("click", () => {
        state.currentRound = 2;
        state.labelCursor = 0;
        setStage(STAGE.LABELING_2);
      });
    });
  }

  function attachLabelingHandlers() {
    document.querySelectorAll("[data-label]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const selected = btn.getAttribute("data-label");
        const list = currentRoundList();
        const sample = list[state.labelCursor];
        sample.userLabel = selected;
        state.labelCursor += 1;
        if (state.labelCursor >= list.length) {
          if (state.currentRound === 1) setStage(STAGE.TRAINING_1);
          else setStage(STAGE.TRAINING_2);
          return;
        }
        refresh();
      });
    });
  }

  function render() {
    if (state.stage === STAGE.BOOT) {
      app.innerHTML = `
        <div class="card">
          <h2>Pet Learn</h2>
          <p class="muted">${state.status}</p>
        </div>
      `;
      return;
    }

    if (state.stage === STAGE.INTRO) {
      app.innerHTML = `
        <div class="card">
          <h1>Pet Learn (ai-feat/testcode 흐름)</h1>
          <p class="muted">1) 데이터 보여주기 2) 라벨링 3) 1차 학습/테스트 4) 추가학습 5) 2차 결과</p>
          <p class="mono">${summaryText()}</p>
          <div class="row">
            <button class="primary" data-action="start-round1">1차 라벨링 시작</button>
          </div>
        </div>
        <div class="card">
          <h3>1차 학습 데이터 (편향)</h3>
          ${renderThumbGrid(state.sampled.train_stage1)}
        </div>
        <div class="card">
          <h3>테스트 데이터</h3>
          ${renderThumbGrid(state.sampled.test, true)}
        </div>
        <div class="card">
          <h3>2차 추가학습 데이터</h3>
          ${renderThumbGrid(state.sampled.train_stage2)}
        </div>
      `;
      attachCommonHandlers();
      return;
    }

    if (state.stage === STAGE.LABELING_1 || state.stage === STAGE.LABELING_2) {
      const list = currentRoundList();
      const sample = list[state.labelCursor];
      const progress = Math.round(
        (state.labelCursor / Math.max(list.length, 1)) * 100,
      );
      app.innerHTML = `
        <div class="card">
          <h2>${state.currentRound}차 라벨링</h2>
          <p class="muted">${state.labelCursor}/${list.length}</p>
          <div class="bar"><div style="width:${progress}%"></div></div>
        </div>
        <div class="card">
          <div class="thumb" style="max-width:340px; margin: 0 auto;">
            <img src="${sample.basePath}.jpg" onerror="this.onerror=null; this.src='${sample.basePath}.png'" />
            <small>${sample.id}</small>
          </div>
          <p style="text-align:center;">이 이미지를 어떻게 라벨링할까요?</p>
          <div class="row" style="justify-content:center;">
            <button data-label="cat">고양이</button>
            <button data-label="dog">강아지</button>
          </div>
        </div>
      `;
      attachLabelingHandlers();
      return;
    }

    if (state.stage === STAGE.TRAINING_1 || state.stage === STAGE.TRAINING_2) {
      const round = state.stage === STAGE.TRAINING_1 ? "1차" : "2차";
      app.innerHTML = `
        <div class="card">
          <h2>${round} 학습 중</h2>
          <div class="bar"><div style="width:${Math.round((state.trainEpoch / Math.max(state.trainTotal, 1)) * 100)}%"></div></div>
          <p class="mono">Epoch ${state.trainEpoch}/${state.trainTotal}, acc ${(state.trainAcc * 100).toFixed(1)}%</p>
        </div>
      `;
      return;
    }

    if (state.stage === STAGE.REFLECT_1) {
      app.innerHTML = `
        <div class="card">
          <h2>1차 테스트 결과</h2>
          <p class="mono">정확도 ${calcAccuracy(state.resultsRound1)}%</p>
        </div>
        <div class="card">
          ${renderThumbGrid(state.resultsRound1, false, true)}
        </div>
        <div class="card">
          <button class="primary" data-action="start-round2">2차 라벨링 시작</button>
        </div>
      `;
      attachCommonHandlers();
      return;
    }

    if (state.stage === STAGE.REFLECT_2) {
      const c1 = calcAccuracy(state.resultsRound1);
      const c2 = calcAccuracy(state.resultsRound2);
      const comp = compareResults(state.resultsRound1, state.resultsRound2);
      app.innerHTML = `
        <div class="card">
          <h2>2차 테스트 결과</h2>
          <p class="mono">1차 ${c1}% -> 2차 ${c2}%</p>
          <p class="mono">개선 ${comp.improved} / 악화 ${comp.regressed} / 유지 ${comp.unchanged}</p>
        </div>
        <div class="card">
          ${renderThumbGrid(state.resultsRound2, false, true)}
        </div>
        <div class="card">
          <button data-action="restart">처음부터 다시</button>
        </div>
      `;
      document
        .querySelector('[data-action="restart"]')
        .addEventListener("click", () => {
          state.sampled = createSplitSamples();
          state.resultsRound1 = [];
          state.resultsRound2 = [];
          state.labelCursor = 0;
          setStage(STAGE.INTRO);
        });
    }
  }

  (async () => {
    try {
      await initModel();
      state.sampled = createSplitSamples();
      setStage(STAGE.INTRO);
    } catch (err) {
      state.status = `초기화 실패: ${err.message}`;
      setStage(STAGE.BOOT);
      return;
    }
  })();

  // Render immediately so users can see loading state even if model loading is slow.
  render();
}
