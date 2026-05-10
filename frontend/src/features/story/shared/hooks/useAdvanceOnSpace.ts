import { useEffect } from "react";

type UseAdvanceOnSpaceOptions = {
  enabled?: boolean;
  onAdvance: () => void;
};

export default function useAdvanceOnSpace({ enabled = true, onAdvance }: UseAdvanceOnSpaceOptions) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Space") return;

      const target = event.target as HTMLElement | null;
      const tagName = target?.tagName;
      if (tagName === "INPUT" || tagName === "TEXTAREA" || tagName === "SELECT" || target?.isContentEditable) return;

      event.preventDefault();
      onAdvance();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enabled, onAdvance]);
}
