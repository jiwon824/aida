import { useNavigate } from "react-router-dom";
import StoryMiniGameShell from "@/features/story/shared/components/StoryMiniGameShell";
import StoryDialoguePanel from "@/features/story/shared/components/StoryDialoguePanel";

import "@/features/story/shared/story.css";
import { TRAIN1_TEMP_MESSAGE } from "./train1-temp.script";

export default function PetTrain1PlaceholderPage() {
  const navigate = useNavigate();

  return (
    <main className="story-page">
      <StoryMiniGameShell>
        <section className="story-scene-frame dialogue">
          <div className="story-scene-content">
            <StoryDialoguePanel
              canAdvance
              onAdvance={() => navigate("/story/pet/discovery")}
              advanceLabel="다음"
            >
              <p className="story-dialogue-text">{TRAIN1_TEMP_MESSAGE}</p>
            </StoryDialoguePanel>
          </div>
        </section>
      </StoryMiniGameShell>
    </main>
  );
}


