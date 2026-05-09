import PetStoryRouteGuard from "@/features/story/pet/components/PetStoryRouteGuard";
import PetStoryTrainPage from "@/features/story/pet/components/PetStoryTrainPage";

import "@/features/story/shared/story.css";

export default function PetTrain1PlaceholderPage() {
  return (
    <PetStoryRouteGuard requireDatasets>
      <PetStoryTrainPage phase="round1" />
    </PetStoryRouteGuard>
  );
}


