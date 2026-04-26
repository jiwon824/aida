export const RAW_COUNTS = {
  black_cat: 50,
  white_cat: 35,
  other_cat: 35,
  black_dog: 35,
  white_dog: 50,
  other_dog: 35,
};

export const SPLIT_PLAN = {
  train_stage1: { black_cat: 10, white_dog: 10 },
  test: {
    black_cat: 3,
    white_dog: 3,
    black_dog: 3,
    white_cat: 3,
    other_cat: 4,
    other_dog: 4,
  },
  train_stage2: { white_cat: 5, other_cat: 5, black_dog: 5, other_dog: 5 },
};

export const CLASS_TO_LABEL = {
  black_cat: "cat",
  white_cat: "cat",
  other_cat: "cat",
  black_dog: "dog",
  white_dog: "dog",
  other_dog: "dog",
};

function createSeededRandom(seed) {
  // Mulberry32: fast deterministic PRNG for reproducible local experiments.
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(values, rng = Math.random) {
  const copied = [...values];
  for (let i = copied.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copied[i], copied[j]] = [copied[j], copied[i]];
  }
  return copied;
}

function interleaveSamples(samples, rng = Math.random) {
  const buckets = [
    ...samples
      .reduce((map, sample) => {
        const label = sample.actualLabel;
        if (!map.has(label)) map.set(label, []);
        map.get(label).push(sample);
        return map;
      }, new Map())
      .values(),
  ];

  buckets.forEach((bucket) => {
    const shuffled = shuffle(bucket, rng);
    bucket.length = 0;
    bucket.push(...shuffled);
  });

  const result = [];
  let hasMore = true;
  while (hasMore) {
    hasMore = false;
    for (const bucket of buckets) {
      if (bucket.length > 0) {
        result.push(bucket.shift());
        hasMore = true;
      }
    }
  }
  return result;
}

function makeSample(classKey, index, split) {
  const id = `${classKey}_${String(index).padStart(3, "0")}`;
  return {
    id,
    classKey,
    split,
    actualLabel: CLASS_TO_LABEL[classKey],
    userLabel: null,
    basePath: `./data/raw/${classKey}/${id}`,
  };
}

export function createSplitSamples({ seed = null } = {}) {
  const rng = seed === null ? Math.random : createSeededRandom(seed);
  const sampled = {
    train_stage1: [],
    test: [],
    train_stage2: [],
  };

  for (const classKey of Object.keys(RAW_COUNTS)) {
    const totalCount = RAW_COUNTS[classKey];
    const c1 = SPLIT_PLAN.train_stage1[classKey] ?? 0;
    const cTest = SPLIT_PLAN.test[classKey] ?? 0;
    const c2 = SPLIT_PLAN.train_stage2[classKey] ?? 0;
    const required = c1 + cTest + c2;

    if (required > totalCount) {
      throw new Error(
        `${classKey} 데이터 부족: 필요 ${required}, 보유 ${totalCount}`,
      );
    }

    const pick = shuffle(
      Array.from({ length: totalCount }, (_, i) => i + 1),
      rng,
    ).slice(0, required);
    const p1 = pick.slice(0, c1);
    const pTest = pick.slice(c1, c1 + cTest);
    const p2 = pick.slice(c1 + cTest);

    p1.forEach((idx) =>
      sampled.train_stage1.push(makeSample(classKey, idx, "train_stage1")),
    );
    pTest.forEach((idx) =>
      sampled.test.push(makeSample(classKey, idx, "test")),
    );
    p2.forEach((idx) =>
      sampled.train_stage2.push(makeSample(classKey, idx, "train_stage2")),
    );
  }

  sampled.train_stage1 = interleaveSamples(sampled.train_stage1, rng);
  sampled.train_stage2 = interleaveSamples(sampled.train_stage2, rng);

  return sampled;
}
