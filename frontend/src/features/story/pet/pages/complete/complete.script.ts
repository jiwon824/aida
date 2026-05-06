export type SceneSpeaker = "나미" | "아이" | "플레이어" | "유치원 AI" | null;

export type SceneId =
  | "S107"
  | "S108"
  | "S109"
  | "S110"
  | "S111"
  | "S112"
  | "S113"
  | "S114"
  | "S115"
  | "S116"
  | "S117"
  | "S118"
  | "S119"
  | "S120"
  | "S121"
  | "S122"
  | "S123"
  | "S124"
  | "S125"
  | "S126";

export type PetTrain2CompleteScene = {
  id: SceneId;
  speaker: SceneSpeaker;
  subtitle: string;
};

export const PET_TRAIN2_COMPLETE_SCENES: Record<SceneId, PetTrain2CompleteScene> = {
  S107: { id: "S107", speaker: "유치원 AI", subtitle: "새로운 사진들을 다시 배워볼게요!" },
  S108: { id: "S108", speaker: null, subtitle: "(학습 완료 효과음)" },
  S109: { id: "S109", speaker: "유치원 AI", subtitle: "다시 한번 볼게요!" },
  S110: { id: "S110", speaker: null, subtitle: "(검은 강아지 사진)" },
  S111: { id: "S111", speaker: "유치원 AI", subtitle: "이 친구는… 강아지일 가능성이 높아요!" },
  S112: { id: "S112", speaker: null, subtitle: "(검은 고양이 사진)" },
  S113: { id: "S113", speaker: "유치원 AI", subtitle: "이 친구는 고양이일 가능성이 높아요!" },
  S114: { id: "S114", speaker: null, subtitle: "(얼룩 강아지 사진)" },
  S115: { id: "S115", speaker: "유치원 AI", subtitle: "강아지일 가능성이 높아요!" },
  S116: { id: "S116", speaker: "플레이어", subtitle: "와! 이제 훨씬 잘 알아봐!" },
  S117: { id: "S117", speaker: "아이", subtitle: "좋아졌어. 하지만 처음 보는 사진은 여전히 헷갈릴 수 있어." },
  S118: { id: "S118", speaker: "아이", subtitle: "그래서 우리마을 동물보호소에서는 AI 결과를 참고하고, 마지막에는 사람이 한 번 더 확인해야 해." },
  S119: { id: "S119", speaker: "나미", subtitle: "정말 고마워! 이제 손님들이 안심하고 올 수 있겠어." },
  S120: { id: "S120", speaker: "나미", subtitle: "사실… AI 말만 너무 믿었던 우리 잘못이기도 해." },
  S121: { id: "S121", speaker: "아이", subtitle: "맞아. 그리고 우리가 처음에 어떤 사진을 보여줬는지도 중요했어." },
  S122: { id: "S122", speaker: "아이", subtitle: "흰 강아지랑 검은 고양이만 있었지?" },
  S123: { id: "S123", speaker: "아이", subtitle: "그래서 색깔을 기준으로 잘못 판단한 거야." },
  S124: { id: "S124", speaker: "아이", subtitle: "AI가 검은 강아지를 고양이라고 한 까닭은?" },
  S125: { id: "S125", speaker: null, subtitle: "정답: 학습한 사진이 색깔에 치우쳐 있었기 때문." },
  S126: { id: "S126", speaker: "아이", subtitle: "다음은 우체국 광장이야. 가볼까?" },
};

export const SCENE_ORDER: SceneId[] = [
  "S107",
  "S108",
  "S109",
  "S110",
  "S111",
  "S112",
  "S113",
  "S114",
  "S115",
  "S116",
  "S117",
  "S118",
  "S119",
  "S120",
  "S121",
  "S122",
  "S123",
  "S124",
  "S125",
  "S126",
];

