import {
  initModel,
  addLabeledSample,
  trainClassifier,
  predict,
  resetSession,
} from "./ai-pet-engine.js?v=20260425_4";
import { createSplitSamples } from "./pet-dataset.js?v=20260425_4";
const DATA_SPLIT_SEED = 42;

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

const ROUND_CONFIG = Object.freeze({
  round1: {
    featureProfile: { embeddingWeight: 0.001, colorWeight: 15 },
    trainingConfig: {
      epochs: 60,
      dropout: 0,
      learningRate: 0.001,
      augment: true,
      validationSplit: 0,
      earlyStopAcc: 0.99,
      seed: 42,
    },
  },
  round2: {
    featureProfile: { embeddingWeight: 1, colorWeight: 0.05 },
    trainingConfig: {
      epochs: 150,
      dropout: 0.4,
      learningRate: 0.001,
      augment: true,
      validationSplit: 0,
      earlyStopAcc: 0.98,
      stage2Weight: 4,
      replayWeight: 1,
      replayCapPerClassKey: 10,
      seed: 43,
    },
  },
});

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

function summarizeByClassKey(results) {
  const summary = new Map();
  for (const result of results) {
    const current = summary.get(result.classKey) ?? {
      classKey: result.classKey,
      total: 0,
      correct: 0,
    };
    current.total += 1;
    if (result.isCorrect) current.correct += 1;
    summary.set(result.classKey, current);
  }

  return [...summary.values()]
    .map((item) => {
      const floor = item.total === 4 ? 3 : 2;
      return {
        ...item,
        accuracy: item.total === 0 ? 0 : Math.round((item.correct / item.total) * 100),
        floor,
        passedFloor: item.correct >= floor,
      };
    })
    .sort((a, b) => a.classKey.localeCompare(b.classKey));
}

function compareGroupedResults(before, after) {
  const beforeMap = new Map(
    summarizeByClassKey(before).map((item) => [item.classKey, item]),
  );
  const afterMap = new Map(
    summarizeByClassKey(after).map((item) => [item.classKey, item]),
  );

  return [...afterMap.entries()].map(([classKey, next]) => {
    const prev = beforeMap.get(classKey) ?? {
      correct: 0,
      total: next.total,
      passedFloor: false,
    };
    return {
      classKey,
      before: `${prev.correct}/${prev.total}`,
      after: `${next.correct}/${next.total}`,
      delta: next.correct - prev.correct,
      passedFloor: next.passedFloor,
    };
  });
}

function getDeltaStatus(delta) {
  if (delta > 0) return "개선";
  if (delta < 0) return "악화";
  return "유지";
}

function renderGroupedSummaryTable(results, { showFloors = false } = {}) {
  const summary = summarizeByClassKey(results);
  if (summary.length === 0) {
    return `<p class="muted">요약할 테스트 결과가 없습니다.</p>`;
  }
  const rows = summary
    .map((item) => {
      const floorCells = showFloors
        ? `<td>${item.floor}/${item.total}</td><td>${item.passedFloor ? "PASS" : "FAIL"}</td>`
        : "";
      return `
        <tr>
          <td>${item.classKey}</td>
          <td>${item.correct}/${item.total}</td>
          <td>${item.accuracy}%</td>
          ${floorCells}
        </tr>
      `;
    })
    .join("");

  return `
    <table style="width:100%; border-collapse: collapse;">
      <thead>
        <tr>
          <th style="text-align:left; border-bottom:1px solid #dbe2ea; padding:6px 4px;">group</th>
          <th style="text-align:left; border-bottom:1px solid #dbe2ea; padding:6px 4px;">correct</th>
          <th style="text-align:left; border-bottom:1px solid #dbe2ea; padding:6px 4px;">accuracy</th>
          ${showFloors
            ? '<th style="text-align:left; border-bottom:1px solid #dbe2ea; padding:6px 4px;">floor</th><th style="text-align:left; border-bottom:1px solid #dbe2ea; padding:6px 4px;">판정</th>'
            : ""}
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function renderGroupedComparison(before, after) {
  const rows = compareGroupedResults(before, after)
    .map((item) => {
      const status = getDeltaStatus(item.delta);
      return `
        <tr>
          <td>${item.classKey}</td>
          <td>${item.before}</td>
          <td>${item.after}</td>
          <td>${status}</td>
          <td>${item.passedFloor ? "PASS" : "FAIL"}</td>
        </tr>
      `;
    })
    .join("");

  return `
    <table style="width:100%; border-collapse: collapse;">
      <thead>
        <tr>
          <th style="text-align:left; border-bottom:1px solid #dbe2ea; padding:6px 4px;">group</th>
          <th style="text-align:left; border-bottom:1px solid #dbe2ea; padding:6px 4px;">1차</th>
          <th style="text-align:left; border-bottom:1px solid #dbe2ea; padding:6px 4px;">2차</th>
          <th style="text-align:left; border-bottom:1px solid #dbe2ea; padding:6px 4px;">변화</th>
          <th style="text-align:left; border-bottom:1px solid #dbe2ea; padding:6px 4px;">floor</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function buildRound2Corpus(sampled, config) {
  const stage2Samples = sampled.train_stage2
    .filter((sample) => sample.userLabel)
    .map((sample) => ({
      ...sample,
      trainingWeight: config.stage2Weight,
      sourceSplit: "train_stage2",
    }));

  const replaySamples = [...sampled.train_stage1]
    .filter((sample) => sample.userLabel)
    .reduce((map, sample) => {
      const bucket = map.get(sample.classKey) ?? [];
      bucket.push(sample);
      map.set(sample.classKey, bucket);
      return map;
    }, new Map());

  const replay = [...replaySamples.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .flatMap(([, bucket]) =>
      bucket
        .sort((a, b) => a.id.localeCompare(b.id))
        .slice(0, config.replayCapPerClassKey)
        .map((sample) => ({
          ...sample,
          trainingWeight: config.replayWeight,
          sourceSplit: "train_stage1_replay",
        })),
    );

  const corpus = [...stage2Samples, ...replay];
  console.log("Round2 corpus", {
    replayIds: replay.map((sample) => sample.id),
    stage2Count: stage2Samples.length,
    replayCount: replay.length,
    effectiveStage2Weight: stage2Samples.length * config.stage2Weight,
    effectiveReplayWeight: replay.length * config.replayWeight,
  });
  return corpus;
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
    const {
      augment = false,
      featureProfile,
      validationSplit = 0,
      ...classifierOptions
    } = trainOptions;
    await resetSession();
    const ordered = [...samples].sort((a, b) => a.id.localeCompare(b.id));
    for (const sample of ordered) {
      if (!sample.userLabel) continue;
      const img = await loadImage(sample);
      await addLabeledSample(img, toLabelIndex(sample.userLabel), {
        weight: sample.trainingWeight ?? 1,
        augment,
        featureProfile,
      });
    }
    await trainClassifier({
      epochs,
      validationSplit,
      ...classifierOptions,
      onEpoch: ({ epoch, totalEpochs, acc }) => {
        state.trainEpoch = epoch;
        state.trainTotal = totalEpochs;
        state.trainAcc = acc;
        refresh();
      },
    });
  }

  async function runTest({ featureProfile }) {
    const results = [];
    for (const sample of state.sampled.test) {
      const img = await loadImage(sample);
      const p = await predict(img, { featureProfile });
      results.push({
        id: sample.id,
        image: `${sample.basePath}.jpg`,
        classKey: sample.classKey,
        split: sample.split,
        predicted: p.label,
        actual: sample.actualLabel,
        isCorrect: p.label === sample.actualLabel,
      });
    }
    return results;
  }

  async function startTrainingRound1() {
    if (state.isTraining) return;
    state.isTraining = true;
    try {
      const { featureProfile, trainingConfig } = ROUND_CONFIG.round1;
      const { epochs, ...trainOptions } = trainingConfig;
      await runTraining(state.sampled.train_stage1, epochs, {
        ...trainOptions,
        featureProfile,
      });
      state.resultsRound1 = await runTest({ featureProfile });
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
      const { featureProfile, trainingConfig } = ROUND_CONFIG.round2;
      const round2Corpus = buildRound2Corpus(state.sampled, trainingConfig);
      const { epochs, ...trainOptions } = trainingConfig;
      await runTraining(round2Corpus, epochs, {
        ...trainOptions,
        featureProfile,
      });
      state.resultsRound2 = await runTest({ featureProfile });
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
          <h3>그룹별 결과</h3>
          ${renderGroupedSummaryTable(state.resultsRound1)}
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
          <h3>2차 그룹별 결과</h3>
          ${renderGroupedSummaryTable(state.resultsRound2, { showFloors: true })}
        </div>
        <div class="card">
          <h3>그룹별 변화</h3>
          ${renderGroupedComparison(state.resultsRound1, state.resultsRound2)}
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
          state.sampled = createSplitSamples({ seed: DATA_SPLIT_SEED });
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
      state.sampled = createSplitSamples({ seed: DATA_SPLIT_SEED });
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
