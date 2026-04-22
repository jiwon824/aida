/**
 * PetPage — 이미지 분류 편향 체험 학습
 *
 * 3차 리팩토링:
 * - label-header를 modal-9slice 안으로 (absolute 포지션 부모 참조)
 * - 비교 페이지: 리스트→카드 그리드로 변경, 이미지 크게
 * - 커스텀 스크롤바 (비교 페이지만)
 * - 고양이 1장 보충 (cat_10 중복 대신 cat_11 별도 이미지)
 */
import { useState, useCallback } from 'react'
import useModel from '../hooks/useModel'
import {
  loadBiasedDataset,
  loadDiverseDataset,
  splitUrlsAndLabels,
  type DatasetItem,
} from '../utils/datasetLoader'

type ContentStep = 'loading' | 'data' | 'training' | 'test' | 'bias' | 'diverse' | 'retraining' | 'compare'

interface TestResult {
  item: DatasetItem
  predicted: number
  confidence: number
  correct: boolean
}

const CONTENT_STEPS: ContentStep[] = ['data', 'test', 'bias', 'diverse', 'compare']

export default function PetPage() {
  const { isReady, error, progress, trainModel, predictImages, resetClassifier } = useModel()
  const [step, setStep] = useState<ContentStep>('loading')
  const [biasedData, setBiasedData] = useState<DatasetItem[]>([])
  const [testData, setTestData] = useState<DatasetItem[]>([])
  const [diverseData, setDiverseData] = useState<DatasetItem[]>([])
  const [firstResults, setFirstResults] = useState<TestResult[]>([])
  const [secondResults, setSecondResults] = useState<TestResult[]>([])
  const [firstAcc, setFirstAcc] = useState(0)
  const [secondAcc, setSecondAcc] = useState(0)
  const [busy, setBusy] = useState(false)

  const loadImgs = (urls: string[]) =>
    Promise.all(urls.map((u) => new Promise<HTMLImageElement>((res, rej) => {
      const img = new Image(); img.crossOrigin = 'anonymous'
      img.onload = () => res(img); img.onerror = () => rej(new Error(u)); img.src = u
    })))

  const runTest = useCallback(async (isSecond: boolean) => {
    setBusy(true)
    const { urls } = splitUrlsAndLabels(testData)
    const imgs = await loadImgs(urls)
    const preds = await predictImages(imgs)
    const results: TestResult[] = testData.map((item, i) => {
      const p = preds[i]; const predicted = p[0] > p[1] ? 0 : 1
      return { item, predicted, confidence: Math.max(p[0], p[1]) * 100, correct: predicted === item.label }
    })
    const acc = (results.filter((r) => r.correct).length / results.length) * 100
    if (isSecond) { setSecondResults(results); setSecondAcc(acc); setStep('compare') }
    else { setFirstResults(results); setFirstAcc(acc); setStep('bias') }
    setBusy(false)
  }, [testData, predictImages])

  if (isReady && step === 'loading' && biasedData.length === 0) {
    loadBiasedDataset().then((b) => {
      loadDiverseDataset().then((d) => {
        setBiasedData(b.train); setTestData(b.test); setDiverseData(d.additional_train); setStep('data')
      })
    })
  }

  const handleTrain = useCallback(async () => {
    setBusy(true); setStep('training')
    const { urls, labels } = splitUrlsAndLabels(biasedData)
    await trainModel(await loadImgs(urls), labels); setStep('test'); setBusy(false)
  }, [biasedData, trainModel])

  const handleRetrain = useCallback(async () => {
    setBusy(true); setStep('retraining'); resetClassifier()
    const combined = [...biasedData, ...diverseData]
    const { urls, labels } = splitUrlsAndLabels(combined)
    await trainModel(await loadImgs(urls), labels); await runTest(true)
  }, [biasedData, diverseData, trainModel, resetClassifier, runTest])

  const cats = (items: DatasetItem[]) => items.filter((d) => d.label === 0)
  const dogs = (items: DatasetItem[]) => items.filter((d) => d.label === 1)
  const dotIndex = CONTENT_STEPS.indexOf(step)

  return (
    <section className="app-main pet-main">
      <div className="modal-9slice pet-frame">
        {/* label-header: modal-9slice 안에 있어야 absolute 위치 정상 동작 */}
        <div className="label-header">
          <div className="lh-left" />
          <div className="lh-mid">동물 분류하기</div>
          <div className="lh-right" />
        </div>

        {/* 내부 콘텐츠 래퍼 — overflow 클리핑은 여기서만  */}
        <div className="pet-inner">
          <div className="pet-dots">
            {CONTENT_STEPS.map((s, i) => (
              <div key={s} className={`pet-dot${i <= dotIndex ? ' on' : ''}${s === step ? ' now' : ''}`} />
            ))}
          </div>

          {error && <div className="pet-error">문제가 발생했어요. 페이지를 새로고침 해주세요.</div>}

          <div className="pet-body">
            {/* ── 로딩 ── */}
            {step === 'loading' && (
              <div className="pet-center">
                <h2>AI 두뇌를 준비하고 있어요</h2>
                <p>처음에는 조금 시간이 걸려요. 잠시만 기다려 주세요!</p>
                <div className="pet-loader" />
              </div>
            )}

            {/* ── 학습 중 ── */}
            {step === 'training' && (
              <div className="pet-center">
                <h2>AI가 사진을 공부하고 있어요</h2>
                {progress && (
                  <>
                    <div className="pet-bar-wrap"><div className="pet-bar" style={{ width: `${(progress.epoch / progress.totalEpochs) * 100}%` }} /></div>
                    <p>{progress.epoch} / {progress.totalEpochs}번째 반복 · 정확도 {(progress.accuracy * 100).toFixed(0)}%</p>
                  </>
                )}
              </div>
            )}

            {/* ── 재학습 중 ── */}
            {step === 'retraining' && (
              <div className="pet-center">
                <h2>더 다양한 사진으로 다시 배우는 중이에요</h2>
                {progress && (
                  <>
                    <div className="pet-bar-wrap"><div className="pet-bar blue" style={{ width: `${(progress.epoch / progress.totalEpochs) * 100}%` }} /></div>
                    <p>{progress.epoch} / {progress.totalEpochs}번째 반복 · 정확도 {(progress.accuracy * 100).toFixed(0)}%</p>
                  </>
                )}
              </div>
            )}

            {/* ── Step 1: 데이터 확인 ── */}
            {step === 'data' && (
              <>
                <div className="pet-top">
                  <h2>이 사진들로 AI를 학습시킬 거예요</h2>
                  <p>고양이와 강아지 사진을 잘 살펴보세요. 어떤 특징이 보이나요?</p>
                </div>
                <div className="pet-groups">
                  <div className="pet-group">
                    <h3 className="pet-group-title cat">고양이 사진</h3>
                    <div className="pet-row">
                      {cats(biasedData).map((d, i) => <img key={i} src={d.path} alt="고양이" className="pet-img" />)}
                    </div>
                  </div>
                  <div className="pet-group">
                    <h3 className="pet-group-title dog">강아지 사진</h3>
                    <div className="pet-row">
                      {dogs(biasedData).map((d, i) => <img key={i} src={d.path} alt="강아지" className="pet-img" />)}
                    </div>
                  </div>
                </div>
                <div className="pet-bottom">
                  <button className="pet-btn" onClick={handleTrain}>이 데이터로 학습 시작</button>
                </div>
              </>
            )}

            {/* ── Step 2: 테스트 ── */}
            {step === 'test' && (
              <>
                <div className="pet-top">
                  <h2>학습이 끝났어요!</h2>
                  <p>AI가 사진을 잘 구분하는지 테스트해 볼까요?</p>
                </div>
                <div className="pet-test-grid">
                  {testData.map((d, i) => (
                    <div key={i} className="pet-test-card">
                      <img src={d.path} alt="테스트" />
                      <span className="pet-test-label">{d.label === 0 ? '고양이' : '강아지'}</span>
                      <span className="pet-test-q">AI의 답은?</span>
                    </div>
                  ))}
                </div>
                <div className="pet-bottom">
                  <button className="pet-btn" onClick={() => runTest(false)}>테스트 실행</button>
                </div>
              </>
            )}

            {/* ── Step 3: 편향 분석 ── */}
            {step === 'bias' && (
              <>
                <div className="pet-top">
                  <h2>테스트 결과 — 정확도 <span className={firstAcc >= 80 ? 'c-good' : 'c-bad'}>{firstAcc.toFixed(0)}%</span></h2>
                </div>
                <div className="pet-bias-layout">
                  <div className="pet-result-grid">
                    {firstResults.map((r, i) => (
                      <div key={i} className={`pet-rcard ${r.correct ? 'ok' : 'ng'}`}>
                        <img src={r.item.path} alt="" />
                        <div className="pet-rcard-txt">
                          <span className="pet-rcard-answer">정답: {r.item.label === 0 ? '고양이' : '강아지'}</span>
                          <span className="pet-rcard-pred">AI 답: {r.predicted === 0 ? '고양이' : '강아지'}</span>
                          <span className={`pet-rcard-verdict ${r.correct ? 'c-good' : 'c-bad'}`}>
                            {r.correct ? '정답!' : '오답'} ({r.confidence.toFixed(0)}%)
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="pet-hint-box">
                    <p>고양이는 전부 <strong>밝은 배경</strong>, 강아지는 전부 <strong>어두운 배경</strong>이었죠?</p>
                    <p>AI가 동물 생김새가 아닌 <strong>배경 밝기</strong>로 구분하는 법을 배워버렸어요!</p>
                    <p className="c-warn">이런 문제를 <strong>데이터 편향</strong>이라고 해요.</p>
                  </div>
                </div>
                <div className="pet-bottom">
                  <button className="pet-btn" onClick={() => setStep('diverse')}>다양한 사진을 추가해 볼까요?</button>
                </div>
              </>
            )}

            {/* ── Step 4: 확장 데이터 ── */}
            {step === 'diverse' && (
              <>
                <div className="pet-top">
                  <h2>다양한 사진을 추가합니다</h2>
                  <p>여러 색상과 배경의 사진을 더 보여주면, AI가 더 잘 배울 수 있을까요?</p>
                </div>
                <div className="pet-groups">
                  <div className="pet-group">
                    <h3 className="pet-group-title cat">추가 고양이</h3>
                    <div className="pet-row">
                      {cats(diverseData).map((d, i) => <img key={i} src={d.path} alt="고양이" className="pet-img" />)}
                    </div>
                  </div>
                  <div className="pet-group">
                    <h3 className="pet-group-title dog">추가 강아지</h3>
                    <div className="pet-row">
                      {dogs(diverseData).map((d, i) => <img key={i} src={d.path} alt="강아지" className="pet-img" />)}
                    </div>
                  </div>
                </div>
                <div className="pet-bottom">
                  <button className="pet-btn" onClick={handleRetrain}>전체 데이터로 다시 학습</button>
                </div>
              </>
            )}

            {/* ── Step 5: 비교 — 카드 그리드 ── */}
            {step === 'compare' && (
              <>
                <div className="pet-top">
                  <h2>학습 결과 비교</h2>
                  <div className="pet-scores">
                    <div className="pet-score-box">
                      <span className="pet-score-label">1차 (편향)</span>
                      <span className={`pet-score-num ${firstAcc >= 80 ? 'c-good' : 'c-bad'}`}>{firstAcc.toFixed(0)}%</span>
                    </div>
                    <span className="pet-arrow">→</span>
                    <div className="pet-score-box">
                      <span className="pet-score-label">2차 (다양)</span>
                      <span className={`pet-score-num ${secondAcc >= 80 ? 'c-good' : 'c-bad'}`}>{secondAcc.toFixed(0)}%</span>
                    </div>
                  </div>
                  <div className="pet-hint-box">
                    {secondAcc > firstAcc ? (
                      <p>다양한 데이터를 추가하니 정확도가 올라갔어요! 편향되지 않은 데이터가 AI를 더 똑똑하게 만듭니다.</p>
                    ) : secondAcc === firstAcc ? (
                      <p>정확도가 같네요! 데이터의 양이나 종류를 더 다양하게 하면 결과가 달라질 수 있어요.</p>
                    ) : (
                      <p>이런! 이번에는 오히려 결과가 나빠졌네요. AI 학습은 한 번에 완벽해지기 어려워요.</p>
                    )}
                  </div>
                </div>
                <div className="pet-compare-scroll">
                  <div className="pet-compare-cols">
                    <div className="pet-compare-col">
                      <h3>1차 결과</h3>
                      <div className="pet-compare-cards">
                        {firstResults.map((r, i) => (
                          <div key={i} className={`pet-ccard ${r.correct ? 'ok' : 'ng'}`}>
                            <img src={r.item.path} alt="" />
                            <div className="pet-ccard-info">
                              <span>{r.item.label === 0 ? '고양이' : '강아지'}</span>
                              <span className={r.correct ? 'c-good' : 'c-bad'}>
                                {r.correct ? '정답' : '오답'} {r.confidence.toFixed(0)}%
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="pet-compare-col">
                      <h3>2차 결과</h3>
                      <div className="pet-compare-cards">
                        {secondResults.map((r, i) => (
                          <div key={i} className={`pet-ccard ${r.correct ? 'ok' : 'ng'}`}>
                            <img src={r.item.path} alt="" />
                            <div className="pet-ccard-info">
                              <span>{r.item.label === 0 ? '고양이' : '강아지'}</span>
                              <span className={r.correct ? 'c-good' : 'c-bad'}>
                                {r.correct ? '정답' : '오답'} {r.confidence.toFixed(0)}%
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {busy && <div className="pet-busy">잠시만 기다려 주세요...</div>}
        </div>
      </div>
    </section>
  )
}
