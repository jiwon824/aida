import { useEffect, useRef } from "react";

import { MNIST_DIGIT_COUNT } from "@/features/mnist/constants";
import type { MnistSample } from "@/features/mnist/types";

const THUMBNAIL_SIZE = 56;
const MNIST_SIZE = 28;

type MnistSampleGalleryProps = {
  samples: MnistSample[];
  selectedDigit: number;
  onSelectDigit: (digit: number) => void;
  onOpen: (sample: MnistSample) => void;
  onDelete: (sample: MnistSample) => void;
};

type SampleThumbnailProps = {
  sample: MnistSample;
  size?: number;
};

export function SampleThumbnail({
  sample,
  size = THUMBNAIL_SIZE,
}: SampleThumbnailProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const imageData = context.createImageData(MNIST_SIZE, MNIST_SIZE);
    for (let i = 0; i < MNIST_SIZE * MNIST_SIZE; i += 1) {
      const value = Math.max(
        0,
        Math.min(255, Math.round((1 - sample.imageData[i]) * 255)),
      );
      imageData.data[i * 4] = value;
      imageData.data[i * 4 + 1] = value;
      imageData.data[i * 4 + 2] = value;
      imageData.data[i * 4 + 3] = 255;
    }

    const offscreen = document.createElement("canvas");
    offscreen.width = MNIST_SIZE;
    offscreen.height = MNIST_SIZE;
    const offscreenContext = offscreen.getContext("2d");
    if (!offscreenContext) return;

    offscreenContext.putImageData(imageData, 0, 0);
    context.imageSmoothingEnabled = false;
    context.clearRect(0, 0, size, size);
    context.drawImage(offscreen, 0, 0, size, size);
  }, [sample, size]);

  return <canvas ref={canvasRef} width={size} height={size} />;
}

export default function MnistSampleGallery({
  samples,
  selectedDigit,
  onSelectDigit,
  onOpen,
  onDelete,
}: MnistSampleGalleryProps) {
  const groupedSamples = Array.from(
    { length: MNIST_DIGIT_COUNT },
    (_, digit) => ({
      digit,
      samples: samples.filter((sample) => sample.label === digit),
    }),
  );
  const selectedSamples = groupedSamples[selectedDigit]?.samples ?? [];

  return (
    <section className="mnist-panel mnist-sample-gallery">
      <div className="mnist-panel-head">
        <div>
          <h2>내가 쓴 손글씨</h2>
        </div>
        <span className="mnist-badge">
          숫자 {selectedDigit} / {selectedSamples.length}장
        </span>
      </div>

      <div className="mnist-sample-tabs" aria-label="손글씨 숫자 선택">
        {groupedSamples.map(({ digit, samples: digitSamples }) => (
          <button
            key={digit}
            type="button"
            className={`mnist-sample-tab${selectedDigit === digit ? " selected" : ""}`}
            onClick={() => onSelectDigit(digit)}
          >
            <strong>{digit}</strong>
            <span>{digitSamples.length}장</span>
          </button>
        ))}
      </div>

      <div className="mnist-sample-list selected">
        {selectedSamples.length === 0 ? (
          <span className="mnist-sample-empty">
            아직 이 숫자의 손글씨가 없어요.
          </span>
        ) : (
          selectedSamples.map((sample) => (
            <div
              className="mnist-sample-item"
              key={sample.id ?? `${sample.label}-${sample.collectedAt}`}
            >
              <button
                type="button"
                className="mnist-sample-thumb"
                onClick={() => onOpen(sample)}
              >
                <SampleThumbnail sample={sample} />
              </button>
              <button
                type="button"
                className="mnist-sample-delete"
                onClick={() => onDelete(sample)}
              >
                삭제
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
