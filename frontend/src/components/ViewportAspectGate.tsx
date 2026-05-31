import { useEffect, useState } from "react";

import { isMnistViewportBlocked } from "@/features/mnist/utils/mnistViewportGuard";

export default function ViewportAspectGate() {
  const [isBlocked, setIsBlocked] = useState(false);

  useEffect(() => {
    const updateViewportBlock = () => {
      setIsBlocked(
        isMnistViewportBlocked({
          width: window.innerWidth,
          height: window.innerHeight,
        }),
      );
    };

    updateViewportBlock();
    window.addEventListener("resize", updateViewportBlock);
    return () => window.removeEventListener("resize", updateViewportBlock);
  }, []);

  if (!isBlocked) {
    return null;
  }

  return (
    <div className="viewport-aspect-gate" role="alert" aria-live="assertive">
      <div className="viewport-aspect-gate-panel">
        <h2>화면 크기를 확인해 주세요</h2>
        <p className="viewport-aspect-gate-message">
          <span>아이다는 1200 x 700 px 이상의 화면에서 이용할 수 있어요.</span>
          <span>
            브라우저를 확대/축소하거나 창 크기를 조정한 뒤 새로고침해 주세요.
          </span>
        </p>
      </div>
    </div>
  );
}
