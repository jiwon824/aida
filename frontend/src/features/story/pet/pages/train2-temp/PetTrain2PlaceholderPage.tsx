import PetStoryRouteGuard from "@/features/story/pet/components/PetStoryRouteGuard";
import PetStoryTrainPage from "@/features/story/pet/components/PetStoryTrainPage";

import "@/features/story/shared/story.css";

export default function PetTrain2PlaceholderPage() {
  return (
    <PetStoryRouteGuard requireDatasets requireRoundOneOutcome>
      <PetStoryTrainPage phase="round2" />
    </PetStoryRouteGuard>
  );
}
