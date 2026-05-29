import animalShelterIcon from "@/assets/images/home/place-animal-shelter.webp";
import postOfficeIcon from "@/assets/images/home/place-post-office.webp";
import townOfficeIcon from "@/assets/images/home/place-town-office.webp";

export type HomeModeOption = {
  id: "pet" | "mnist" | "rag";
  to: string;
  title: string;
  description: string;
  iconSrc: string;
  tone: "featured" | "default";
};

export const HOME_MODE_OPTIONS: HomeModeOption[] = [
  {
    id: "pet",
    to: "/pet",
    title: "동물 유치원",
    description: "동물 사진을 보고 고양이와 강아지를 구분하도록 AI를 가르쳐요.",
    iconSrc: animalShelterIcon,
    tone: "featured",
  },
  {
    id: "mnist",
    to: "/mnist",
    title: "우체국",
    description: "손글씨 숫자 카드를 모아 숫자를 읽는 AI를 훈련해요.",
    iconSrc: postOfficeIcon,
    tone: "default",
  },
  {
    id: "rag",
    to: "/rag?returnTo=home",
    title: "마을 사무소",
    description: "문서를 살펴보고 근거를 찾아 답하는 AI를 배워요.",
    iconSrc: townOfficeIcon,
    tone: "default",
  },
];
