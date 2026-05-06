export type SceneSpeaker = "나미" | "아이" | "플레이어" | "유치원 AI" | null;

export type TrainRound1Scene = {
  id: string;
  speaker: SceneSpeaker;
  subtitle: string;
  kind?: "dialogue" | "labeling-intro";
};

export const TRAIN_ROUND1_SCENES: TrainRound1Scene[] = [
  { id: "S067", speaker: null, subtitle: "(나미가 유치원 AI에게 흰 고양이를 보여준다.)" },
  { id: "S068", speaker: "유치원 AI", subtitle: "이 친구는… 강아지일 가능성이 높아요!" },
  { id: "S069", speaker: null, subtitle: "(이번에는 나미가 검정 강아지를 보여준다.)" },
  { id: "S070", speaker: "유치원 AI", subtitle: "이 친구는… 고양이일 가능성이 높아요!" },
  { id: "S071", speaker: "나미", subtitle: "봐… 자꾸 이상하게 말하지? 도대체 뭐가 문제인지 모르겠어…" },
  { id: "S072", speaker: "아이", subtitle: "지금 유치원 AI는 아직 충분히 배우지 못한 상태야." },
  { id: "S073", speaker: "아이", subtitle: "지금부터 우리가 유치원 AI의 선생님이 되어보자." },
  { id: "S074", speaker: "플레이어", subtitle: "선생님?" },
  { id: "S074A", speaker: null, subtitle: "", kind: "labeling-intro" },
  { id: "S075", speaker: "아이", subtitle: "응. 유치원 AI는 사진 속 동물이 뭔지 아직 모르거든." },
  { id: "S075", speaker: "아이", subtitle: "우리가 정답 이름표를 골라서 가르쳐주자." },
  { id: "S076", speaker: "플레이어", subtitle: "이름표를 붙이면 유치원 AI가 배울 수 있어?" },
  { id: "S077", speaker: "아이", subtitle: "응. 우리가 알려준 사진과 이름표를 보고 배우는 거야." },
  { id: "S078", speaker: "아이", subtitle: "시작해볼까?" },
];

export const SAMPLE_CARD_STACK = [
  { id: "dog-1", species: "dog" as const },
  { id: "cat-1", species: "cat" as const },
  { id: "dog-2", species: "dog" as const },
  { id: "cat-2", species: "cat" as const },
  { id: "dog-3", species: "dog" as const },
  { id: "cat-3", species: "cat" as const },
];

