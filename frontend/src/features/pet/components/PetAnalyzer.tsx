import { useCallback, useState, type SyntheticEvent } from 'react'
import usePetModel, { type PredictionResultItem } from '../hooks/usePetModel'

interface PetAnalyzerProps {
  imageSrc?: string
  imageAlt?: string
  classNames?: string[]
}

const DEFAULT_IMAGE_SRC = '/data/biased/test/cat_test_01.jpg'

function renderProbability(probability: number): string {
  return `${(probability * 100).toFixed(2)}%`
}

export default function PetAnalyzer({
  imageSrc = DEFAULT_IMAGE_SRC,
  imageAlt = 'Pet sample',
  classNames,
}: PetAnalyzerProps) {
  const { isLoading, predictionResult, error, analyzeImage } = usePetModel({ classNames })
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const handleImageLoad = useCallback(
    async (event: SyntheticEvent<HTMLImageElement>) => {
      try {
        setIsAnalyzing(true)
        await analyzeImage(event.currentTarget)
      } finally {
        setIsAnalyzing(false)
      }
    },
    [analyzeImage],
  )

  const isBusy = isLoading || isAnalyzing

  return (
    <section>
      <h2>Pet Model Analyzer</h2>

      <img
        src={imageSrc}
        alt={imageAlt}
        crossOrigin="anonymous"
        onLoad={handleImageLoad}
        style={{ width: 320, maxWidth: '100%', borderRadius: 8 }}
      />

      {isBusy && <p>모델을 불러오는 중...</p>}
      {error && <p role="alert">Error: {error}</p>}

      {!isBusy && !error && predictionResult && predictionResult.length > 0 && (
        <div>
          <h3>Prediction Result</h3>
          <ul>
            {predictionResult.map((item: PredictionResultItem) => (
              <li key={item.className}>
                {item.className}: {renderProbability(item.probability)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
