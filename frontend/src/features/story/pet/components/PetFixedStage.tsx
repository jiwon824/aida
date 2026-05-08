import { useEffect, useState, type ReactNode } from "react";

const PET_STAGE_WIDTH = 1280;
const PET_STAGE_HEIGHT = 800;

function getStageScale() {
  if (typeof window === "undefined") return 1;
  const scale = Math.max(
    window.innerWidth / PET_STAGE_WIDTH,
    window.innerHeight / PET_STAGE_HEIGHT,
  );
  return Math.max(0.1, scale);
}

export default function PetFixedStage({ children }: { children: ReactNode }) {
  const [scale, setScale] = useState(getStageScale);

  useEffect(() => {
    const onResize = () => setScale(getStageScale());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <div className="pet-stage-viewport">
      <div
        className="pet-stage-fixed"
        style={{ transform: `translate(-50%, -50%) scale(${scale})` }}
      >
        {children}
      </div>
    </div>
  );
}
