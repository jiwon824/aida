import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import StoryMiniGameShell from "@/features/story/shared/components/StoryMiniGameShell";
import StoryDialoguePanel from "@/features/story/shared/components/StoryDialoguePanel";
import { usePetStorySessionDispatch } from "@/features/story/pet/state/petStorySessionStore";

import "@/features/story/shared/story.css";

export default function PetStoryNextPage() {
  const navigate = useNavigate();
  const dispatch = usePetStorySessionDispatch();

  useEffect(() => {
    dispatch({ type: "clear" });
  }, [dispatch]);

  return (
    <main className="story-page">
      <StoryMiniGameShell>
        <section className="story-scene-frame dialogue">
          <div className="story-scene-content">
            <StoryDialoguePanel>
              <p className="story-dialogue-text">
                유치원 AI가 왜 헷갈렸는지 이제 감이 잡혔어요.
              </p>
              <p className="story-dialogue-text">
                다음 파트는 아직 이어서 구현 중이지만, 바로 넘어갈 수 있는 길은 열어둘게요.
              </p>
              <div className="story-choice-group" role="group" aria-label="다음 이동 선택">
                <button
                  type="button"
                  className="story-choice-button"
                  onClick={() => navigate("/story")}
                >
                  다음 스토리 보러 가기
                </button>
                <button
                  type="button"
                  className="story-choice-button"
                  onClick={() => navigate("/story/pet/intro")}
                >
                  pet 스토리 다시 보기
                </button>
              </div>
            </StoryDialoguePanel>
          </div>
        </section>
      </StoryMiniGameShell>
    </main>
  );
}