import PetStoryRouteGuard from "@/features/story/pet/components/PetStoryRouteGuard";
import PetStoryTrainPage from "@/features/story/pet/components/PetStoryTrainPage";

import "@/features/story/shared/story.css";

export default function PetTrain1Entry() {
  return (
    <PetStoryRouteGuard requireDatasets>
      <PetStoryTrainPage phase="round1" />
    </PetStoryRouteGuard>
  );
}


