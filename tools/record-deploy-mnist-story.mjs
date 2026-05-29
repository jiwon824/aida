import { spawn } from 'node:child_process';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const BASE_URL = 'https://k14d105.p.ssafy.io';
const WIDTH = 1920;
const HEIGHT = 1080;
const FPS = 12;
const FRAME_INTERVAL_MS = Math.round(1000 / FPS);
const MAX_RECORD_MS = 6 * 60 * 1000;
const OUT_DIR = resolve('C:/Users/SSAFY/Desktop/GD/Copilot_Shared/artifacts/portfolio-submission/current');
const WORK_DIR = resolve('C:/tmp/aida-deploy-mnist-recording');
const FRAMES_DIR = join(WORK_DIR, 'frames');
const USER_DATA_DIR = join(WORK_DIR, `chrome-profile-${Date.now().toString(36)}`);
const OUTPUT_FILE = join(OUT_DIR, 'S14P31D105_story_playthrough_20260529.webm');
const LOG_FILE = join(OUT_DIR, 'S14P31D105_story_playthrough_20260529.log');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

let isTransitioning = false; // Flag to pause frame capture during DOM paints to prevent incomplete renderings

function wait(ms) {
  return new Promise((resolveWait) => setTimeout(resolveWait, ms));
}

async function waitForJson(url, timeoutMs = 15000) {
  const start = Date.now();
  let lastError;
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch (error) {
      lastError = error;
    }
    await wait(250);
  }
  throw lastError ?? new Error(`Timed out waiting for ${url}`);
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.handlers = new Map();
    this.sessionId = null;
  }

  async open() {
    await new Promise((resolveOpen, rejectOpen) => {
      this.ws.addEventListener('open', resolveOpen, { once: true });
      this.ws.addEventListener('error', rejectOpen, { once: true });
    });

    this.ws.addEventListener('message', (event) => {
      const message = JSON.parse(event.data);
      if (message.id && this.pending.has(message.id)) {
        const { resolveSend, rejectSend } = this.pending.get(message.id);
        this.pending.delete(message.id);
        if (message.error) rejectSend(new Error(message.error.message));
        else resolveSend(message.result ?? {});
        return;
      }

      const callbacks = this.handlers.get(message.method);
      if (callbacks) callbacks.forEach((callback) => callback(message.params ?? {}));
    });
  }

  on(method, callback) {
    if (!this.handlers.has(method)) this.handlers.set(method, []);
    this.handlers.get(method).push(callback);
  }

  send(method, params = {}, useSession = true) {
    const id = this.nextId++;
    const payload = { id, method, params };
    if (useSession && this.sessionId) payload.sessionId = this.sessionId;
    const promise = new Promise((resolveSend, rejectSend) => {
      this.pending.set(id, { resolveSend, rejectSend });
    });
    this.ws.send(JSON.stringify(payload));
    return promise;
  }

  close() {
    this.ws.close();
  }
}

async function attachToPage(port) {
  const tabs = await waitForJson(`http://127.0.0.1:${port}/json/list`);
  const pageTab = tabs.find((tab) => tab.type === 'page');
  if (!pageTab?.webSocketDebuggerUrl) {
    throw new Error('No debuggable Chrome page found.');
  }

  const browser = new CdpClient(pageTab.webSocketDebuggerUrl);
  await browser.open();
  const { targetInfo } = await browser.send('Target.getTargetInfo', {}, false);
  const { sessionId } = await browser.send(
    'Target.attachToTarget',
    { targetId: targetInfo.targetId, flatten: true },
    false,
  );
  browser.sessionId = sessionId;
  return browser;
}

async function evaluate(cdp, expression, awaitPromise = true) {
  const result = await cdp.send('Runtime.evaluate', {
    expression,
    awaitPromise,
    returnByValue: true,
    userGesture: true,
  });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.text ?? 'Runtime.evaluate failed');
  }
  return result.result?.value;
}

async function waitForPageReady(cdp) {
  for (let i = 0; i < 12; i += 1) {
    const ready = await evaluate(cdp, 'document.readyState === "complete"').catch(() => false);
    if (ready) return;
    await wait(200);
  }
  console.log('[Page Ready Timeout] Bypassing readyState complete block.');
}

async function waitForVisualAssets(cdp) {
  await evaluate(cdp, `(
    async () => {
      if (document.fonts?.ready) await document.fonts.ready;

      const imageUrls = new Set();
      for (const image of Array.from(document.images)) {
        if (image.currentSrc || image.src) imageUrls.add(image.currentSrc || image.src);
      }

      for (const element of Array.from(document.querySelectorAll('*'))) {
        const style = getComputedStyle(element);
        for (const value of [style.backgroundImage, style.borderImageSource, style.listStyleImage]) {
          for (const match of value.matchAll(/url\\(["']?([^"')]+)["']?\\)/g)) {
            imageUrls.add(new URL(match[1], location.href).href);
          }
        }
      }

      // 💡 이미지 로드 지연 시 무한 루프 락을 막기 위해 1.2초 타임아웃 강제 부여
      await Promise.race([
        Promise.all(Array.from(imageUrls).map((url) => new Promise((resolveImage) => {
          const image = new Image();
          const done = () => resolveImage(true);
          image.onload = done;
          image.onerror = done;
          image.src = url;
          if (image.complete) done();
        }))),
        new Promise((resolveTimeout) => setTimeout(resolveTimeout, 1200))
      ]);

      await new Promise((resolveFrame) => requestAnimationFrame(() => requestAnimationFrame(resolveFrame)));
      return { imageCount: imageUrls.size };
    }
  )()`);
}

async function waitForStableStoryFrame(cdp) {
  isTransitioning = true;
  let previous = '';
  let stableCount = 0;

  for (let i = 0; i < 15; i += 1) {
    await waitForVisualAssets(cdp).catch(() => {});
    const signature = await evaluate(cdp, `(() => {
      const scene = document.querySelector('.story-scene-frame, .mnist-story-experience, .story-mnist-mini-choice-scene, .select-layout');
      const rect = scene?.getBoundingClientRect();
      return JSON.stringify({
        path: location.pathname,
        text: document.body.innerText.slice(0, 500),
        rect: rect ? [Math.round(rect.x), Math.round(rect.y), Math.round(rect.width), Math.round(rect.height)] : null,
        loadingImages: Array.from(document.images).filter((image) => !image.complete).length,
      });
    })()`).catch(() => null);

    if (signature && signature === previous) {
      stableCount += 1;
      if (stableCount >= 2) {
        isTransitioning = false;
        return;
      }
    } else if (signature) {
      previous = signature;
      stableCount = 0;
    }
    await wait(300);
  }

  isTransitioning = false;
}

async function navigateAndStabilize(cdp, url, settleMs = 900) {
  isTransitioning = true;
  await cdp.send('Page.navigate', { url });
  await waitForPageReady(cdp);
  await waitForStableStoryFrame(cdp);
  await wait(settleMs);
  isTransitioning = false;
}

async function drawDigitAndClick(cdp) {
  return evaluate(cdp, `(() => {
    const canvas = document.querySelector('canvas.mnist-story-canvas');
    if (!canvas) return false;
    const rect = canvas.getBoundingClientRect();
    const points = [
      [0.34, 0.22], [0.68, 0.22], [0.70, 0.42], [0.43, 0.48],
      [0.72, 0.55], [0.69, 0.78], [0.35, 0.78]
    ];
    const fire = (type, x, y) => canvas.dispatchEvent(new MouseEvent(type, {
      bubbles: true,
      cancelable: true,
      clientX: rect.left + x * rect.width,
      clientY: rect.top + y * rect.height,
      buttons: type === 'mouseup' ? 0 : 1,
    }));
    fire('mousedown', points[0][0], points[0][1]);
    for (const [x, y] of points.slice(1)) fire('mousemove', x, y);
    fire('mouseup', points.at(-1)[0], points.at(-1)[1]);
    const button = document.querySelector('.mnist-story-action:not(:disabled)');
    if (button) button.click();
    return true;
  })()`);
}

async function clickNextAvailable(cdp) {
  return evaluate(cdp, `(() => {
    const selectors = [
      '.pet-discovery-choice-button',
      '.story-replay-next-continue',
      '.story-replay-next-home',
      '.story-choice-card:not(:disabled)', 
      '.story-mnist-choice-card.choice-diverse',
      '.story-mnist-correct-advance',
      '.story-mnist-wrong-advance',
      '.mnist-story-action:not(:disabled)',
      '.story-scene-advance:not(:disabled)',
      '.story-text-action:not(:disabled)',
      '.btn-confirm:not(:disabled)'
    ];
    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element) {
        element.click();
        return selector;
      }
    }
    return null;
  })()`);
}

async function readUiState(cdp) {
  return evaluate(cdp, `(() => ({
    url: location.href,
    title: document.title,
    text: document.body.innerText.slice(0, 800),
    hasCanvas: Boolean(document.querySelector('canvas.mnist-story-canvas')),
    hasReplayDialog: Boolean(document.querySelector('.story-replay-next-dialog')),
    hasSkipButton: location.pathname.toLowerCase().includes('/story/mnist')
      && Boolean(document.querySelector('.mnist-story-experience.collect-cards .mnist-story-skip-collection:not(:disabled)')),
    hasNicknameInput: Boolean(document.querySelector('.story-registration-input')),
    hasPetChoice: Boolean(document.querySelector('.pet-labeling-scene-choice')),
    hasPetReflection: Boolean(document.querySelector('.pet-reflection-scene-comment-bubble')),
    hasPetTrainingReady: Boolean(document.querySelector('.pet-reflect-ready-screen')),
    hasPetTrainingProgress: Boolean(document.querySelector('.pet-training-screen')),
    hasPetQuizScene: Boolean(document.querySelector('.pet-complete-quiz-scene')),
    hasNext: Boolean(document.querySelector('.story-scene-advance, .story-text-action, .mnist-story-action, .story-mnist-choice-card, .story-mnist-correct-advance, .story-mnist-wrong-advance, .btn-confirm, .story-choice-card, .mnist-story-skip-collection:not(:disabled), .story-replay-next-continue')),
  }))()`);
}

async function startFrameCapture(cdp) {
  let frame = 0;
  let capturing = false;
  let stopped = false;

  const timer = setInterval(async () => {
    // PAUSE frame captures during active CSS/DOM layout transitions or incomplete paints
    if (capturing || stopped || isTransitioning) return;
    capturing = true;
    try {
      const result = await cdp.send('Page.captureScreenshot', {
        format: 'png',
        captureBeyondViewport: false,
        fromSurface: true,
      });
      frame += 1;
      await writeFile(join(FRAMES_DIR, `frame_${String(frame).padStart(5, '0')}.png`), result.data, 'base64');
    } catch (error) {
      console.error('Capture failed:', error.message);
    } finally {
      capturing = false;
    }
  }, FRAME_INTERVAL_MS);

  return async () => {
    stopped = true;
    clearInterval(timer);
    while (capturing) await wait(50);
    return frame;
  };
}

async function driveStory(cdp) {
  const start = Date.now();
  let idleLoops = 0;
  let lastAction = null;
  while (Date.now() - start < MAX_RECORD_MS) {
    const state = await readUiState(cdp);
    if (state.hasReplayDialog || /\/home$/.test(new URL(state.url).pathname)) {
      await wait(3000); 
      return { reason: 'story-ended', state };
    }

    // CRITICAL FIX: Automatically fill and submit s088 / s123B nickname popup to bypass typing bottlenecks
    if (state.hasNicknameInput) {
      const filled = await evaluate(cdp, `(() => {
        const input = document.querySelector('.story-registration-input');
        if (input && !input.value) {
          input.value = '플레이어' + Math.floor(1000 + Math.random() * 9000);
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new Event('change', { bubbles: true }));
          
          const btn = document.querySelector('.story-text-action, .btn-confirm');
          if (btn) {
            btn.click();
            return true;
          }
        }
        return false;
      })()`);
      if (filled) {
        console.log('[Onboarding] Automatically filled and submitted s088 nickname popup!');
        isTransitioning = true;
        await wait(500); // Let the DOM repaint before capturing again
        isTransitioning = false;
        await wait(1800);
        continue;
      }
    }

    // CRITICAL REQUIREMENT: If the SKIP button becomes active in MNIST digit drawing session, click it immediately!
    if (state.hasSkipButton) {
      const skipped = await evaluate(cdp, `(() => {
        if (!location.pathname.toLowerCase().includes('/story/mnist')) return false;
        const btn = document.querySelector('.mnist-story-experience.collect-cards .mnist-story-skip-collection:not(:disabled)');
        if (btn) { btn.click(); return true; }
        return false;
      })()`);
      if (skipped) {
        console.log('[MNIST STORY] Skip button detected and clicked! Bypassing further drawing.');
        isTransitioning = true;
        await wait(500); 
        isTransitioning = false;
        lastAction = 'skip';
        idleLoops = 0;
        await wait(2200); 
        continue;
      }
    }

    if (state.hasCanvas) {
      await drawDigitAndClick(cdp);
      lastAction = 'draw';
      idleLoops = 0;
      await wait(1800);
      continue;
    }

    const action = await clickNextAvailable(cdp);
    if (action) {
      isTransitioning = true; // Pause recording to filter out 1-frame layout splits
      lastAction = action;
      idleLoops = 0;
      await wait(450); // Dynamic wait to let browser complete rendering cycle
      isTransitioning = false; // Resume recording
      
      await wait(action.includes('mnist-story-skip') ? 1800 : 900);
      continue;
    }

    idleLoops += 1;
    if (idleLoops > 18) {
      return { reason: 'no-action-available', state, lastAction };
    }
    await wait(500);
  }
  return { reason: 'timeout', state: await readUiState(cdp), lastAction };
}

async function drivePetStory(cdp) {
  const start = Date.now();
  let idleLoops = 0;
  let lastAction = null;
  while (Date.now() - start < MAX_RECORD_MS) {
    const state = await readUiState(cdp);
    
    // PET 범위를 벗어나거나 다른 스토리로 넘어갔을 경우 종료
    const parsedUrl = new URL(state.url);
    if (!parsedUrl.pathname.includes('/story/pet') && !parsedUrl.pathname.includes('/pet')) {
      console.log(`[PET STORY] Switched URL to ${state.url}, exiting PET driver.`);
      return { reason: 'url-changed', state };
    }
    
    if (state.hasReplayDialog) {
      const clicked = await evaluate(cdp, `(() => {
        const btn = document.querySelector('.story-replay-next-continue');
        if (btn) { btn.click(); return true; }
        const homeBtn = document.querySelector('.story-replay-next-home');
        if (homeBtn) { homeBtn.click(); return true; }
        return false;
      })()`);
      if (clicked) {
        console.log('[PET STORY] Clicked replay dialog continue button!');
        isTransitioning = true;
        await wait(500);
        isTransitioning = false;
        await wait(1800);
        continue;
      }
    }
    
    // 1. 닉네임 입력 (만약 PET 중 닉네임 팝업이 뜨는 기괴한 상황 대비)
    if (state.hasNicknameInput) {
      const filled = await evaluate(cdp, `(() => {
        const input = document.querySelector('.story-registration-input');
        if (input && !input.value) {
          input.value = '플레이어' + Math.floor(1000 + Math.random() * 9000);
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new Event('change', { bubbles: true }));
          const btn = document.querySelector('.story-text-action, .btn-confirm');
          if (btn) { btn.click(); return true; }
        }
        return false;
      })()`);
      if (filled) {
        console.log('[PET STORY] Handled unexpected nickname popup during PET.');
        isTransitioning = true;
        await wait(500);
        isTransitioning = false;
        await wait(1800);
        continue;
      }
    }

    // 2. PET 퀴즈 화면 (완료 씬의 S123B 퀴즈 단계)
    if (state.hasPetQuizScene) {
      const clickedQuiz = await evaluate(cdp, `(() => {
        const quizEl = document.querySelector('.pet-complete-quiz-scene');
        if (quizEl) {
          quizEl.click();
          return true;
        }
        return false;
      })()`);
      if (clickedQuiz) {
        console.log('[PET STORY] Clicked quiz screen to advance step.');
        isTransitioning = true;
        await wait(450);
        isTransitioning = false;
        await wait(1400);
        continue;
      }
    }

    // 3. PET 라벨링 미니게임 (강아지/고양이 고르기)
    if (state.hasPetChoice) {
      const clickedChoice = await evaluate(cdp, `(() => {
        const leftBtn = document.querySelector('.pet-labeling-scene-choice.left');
        if (leftBtn && !leftBtn.disabled) {
          leftBtn.click();
          return true;
        }
        return false;
      })()`);
      if (clickedChoice) {
        console.log('[PET STORY] Labeling choice clicked (DOG).');
        isTransitioning = true;
        await wait(250);
        isTransitioning = false;
        await wait(600); 
        continue;
      }
    }

    // 4. PET 리플렉션 (말풍선 피드백 진행)
    if (state.hasPetReflection) {
      const clickedReflection = await evaluate(cdp, `(() => {
        const bubble = document.querySelector('.pet-reflection-scene-comment-bubble');
        if (bubble) {
          bubble.click();
          return true;
        }
        return false;
      })()`);
      if (clickedReflection) {
        console.log('[PET STORY] Clicked comment bubble in reflection screen.');
        isTransitioning = true;
        await wait(450);
        isTransitioning = false;
        await wait(1200);
        continue;
      }
    }

    // 5. PET 훈련 대기중
    if (state.hasPetTrainingProgress || state.hasPetTrainingReady) {
      console.log('[PET STORY] AI Model training in progress... waiting...');
      await wait(1000);
      continue;
    }

    // 6. 일반 인트로/아웃트로 씬 넥스트 클릭
    const action = await clickNextAvailable(cdp);
    if (action) {
      console.log(`[PET STORY] Clicked next available: ${action}`);
      isTransitioning = true;
      lastAction = action;
      idleLoops = 0;
      await wait(450);
      isTransitioning = false;
      await wait(1000);
      continue;
    }

    idleLoops += 1;
    if (idleLoops > 25) {
      return { reason: 'no-action-available', state, lastAction };
    }
    await wait(500);
  }
  return { reason: 'timeout', state: await readUiState(cdp), lastAction };
}

async function runSequentialPlaythrough(cdp, isWarmup) {
  // 1단계: 온보딩 감상 (가입 전 인트로)
  console.log(`[Step 1] Navigating to Onboarding Intro...`);
  await navigateAndStabilize(cdp, `${BASE_URL}/story/onboarding`, 1800);

  console.log(`[Step 1] Driving Onboarding story scenes...`);
  let state = await readUiState(cdp);
  const onboardingStart = Date.now();
  while (Date.now() - onboardingStart < 60000) {
    state = await readUiState(cdp);
    
    // Automatically submit nickname if popup appears during onboarding scenes
    if (state.hasNicknameInput) {
      const filled = await evaluate(cdp, `(() => {
        const input = document.querySelector('.story-registration-input');
        if (input && !input.value) {
          input.value = '플레이어' + Math.floor(1000 + Math.random() * 9000);
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new Event('change', { bubbles: true }));
          const btn = document.querySelector('.story-text-action, .btn-confirm');
          if (btn) { btn.click(); return true; }
        }
        return false;
      })()`);
      if (filled) {
        await wait(2200);
        continue;
      }
    }

    const currentPath = await evaluate(cdp, `location.pathname`);
    if (/\/signup|\/login/.test(currentPath) || /\/signup|\/login/.test(state.url) || !state.hasNext) {
      break;
    }
    const action = await clickNextAvailable(cdp);
    if (action) {
      const postClickPath = await evaluate(cdp, `location.pathname`);
      if (/\/signup|\/login/.test(postClickPath)) {
        break;
      }
      isTransitioning = true;
      await wait(450);
      isTransitioning = false;
      await wait(1300);
      continue;
    }
    await wait(500);
  }
  console.log(`[Step 1] Onboarding completed.`);

  // 2단계: 물리적 회원가입 및 돔(DOM) 인터랙션 통과
  console.log(`[Step 2] Performing physical signup on the DOM...`);
  const nickname = `플레이어${Math.floor(1000 + Math.random() * 9000)}`;
  const password = '1234';
  const auth = { nickname, characterName: '토끼' };

  // 만약 현재 URL이 signup이 아니면 signup으로 이동
  const isSignupPage = await evaluate(cdp, `location.pathname.includes('/signup')`);
  if (!isSignupPage) {
    console.log(`[Step 2] Navigating directly to signup page...`);
    await evaluate(cdp, `location.href = "${BASE_URL}/signup"`);
    await wait(1500);
    await waitForPageReady(cdp);
    await wait(1000);
  }

  // signup input 3개 요소 마운트 교차 대기 (최대 5초)
  console.log(`[Step 2] Waiting for signup input elements...`);
  let inputsLoaded = false;
  for (let i = 0; i < 20; i++) {
    inputsLoaded = await evaluate(cdp, `(() => {
      const nick = document.querySelector('input[name="nickname"]');
      const pw = document.querySelector('input[name="password"]');
      const pwConf = document.querySelector('input[name="passwordConfirm"]');
      return Boolean(nick && pw && pwConf);
    })()`);
    if (inputsLoaded) break;
    await wait(300);
  }
  if (!inputsLoaded) {
    throw new Error('Failed to load signup page inputs!');
  }

  console.log(`[Step 2] Inputs loaded. Settling DOM listeners for 1.5s...`);
  await wait(1500);

  // 1) Form 입력값 채우기 (React 상태 우회 및 포커스 타이핑 수명 주기 적용)
  console.log(`[Step 2] Filling in user registration details (Nickname: ${nickname})...`);
  const formSuccess = await evaluate(cdp, `(() => {
    const nickInput = document.querySelector('input[name="nickname"]');
    const pwInput = document.querySelector('input[name="password"]');
    const pwConfirmInput = document.querySelector('input[name="passwordConfirm"]');
    
    const setReactValue = (input, value) => {
      if (!input) return;
      input.focus(); // 포커싱을 주어 컴포넌트 활성화
      const nativeSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        "value"
      ).set;
      nativeSetter.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      input.blur(); // 블러 처리로 이벤트 전파 완료 보증
    };

    if (nickInput && pwInput && pwConfirmInput) {
      setReactValue(nickInput, '${nickname}');
      setReactValue(pwInput, '${password}');
      setReactValue(pwConfirmInput, '${password}');
      return true;
    }
    return false;
  })()`);

  if (!formSuccess) {
    throw new Error('Failed to find signup form inputs!');
  }
  await wait(1500); // 캡처 화면에 입력값이 선명하게 보일 수 있도록 넉넉한 가시성 딜레이 부여

  // 2) 캐릭터 선택 단계로 넘어가기 버튼 클릭
  console.log(`[Step 2] Clicking 'Character Select' button...`);
  const continueClicked = await evaluate(cdp, `(() => {
    const btn = document.querySelector('.signup-submit');
    if (btn) {
      btn.click();
      return true;
    }
    return false;
  })()`);

  if (!continueClicked) {
    throw new Error('Failed to click continue button on signup form!');
  }

  // 폼 검증 에러가 발생했는지 확인하기 위한 600ms 짧은 대기
  await wait(600);
  const formValidationError = await evaluate(cdp, `(() => {
    const errEl = document.querySelector('.login-error');
    return errEl ? errEl.innerText.trim() : '';
  })()`);
  if (formValidationError) {
    throw new Error(`Signup validation failed on form submit: ${formValidationError}`);
  }

  // 캐릭터 카드가 로딩되어 화면에 노출될 때까지 대기 (최대 6초)
  console.log(`[Step 2] Waiting for character cards to load...`);
  let cardsLoaded = false;
  for (let i = 0; i < 20; i++) {
    cardsLoaded = await evaluate(cdp, `(() => {
      return document.querySelectorAll('.profile-character-card').length > 0;
    })()`);
    if (cardsLoaded) break;
    await wait(300);
  }

  if (!cardsLoaded) {
    throw new Error('Timed out waiting for character cards to render!');
  }

  await wait(1000);

  // 3) 토끼 캐릭터 찾아서 클릭하기
  console.log(`[Step 2] Selecting female Rabbit character...`);
  const characterSelected = await evaluate(cdp, `(() => {
    const cards = Array.from(document.querySelectorAll('.profile-character-card'));
    const rabbitCard = cards.find(c => c.innerText.includes('토끼'));
    if (rabbitCard) {
      rabbitCard.click();
      return true;
    } else if (cards.length > 0) {
      // 토끼가 없을 경우 첫 번째 캐릭터 강제 선택
      cards[0].click();
      return true;
    }
    return false;
  })()`);

  if (!characterSelected) {
    throw new Error('Failed to select a character card!');
  }
  await wait(1200); // 캐릭터 선택 시각적 렌더링 피드백 시간

  // 4) 가입하기 최종 버튼 클릭
  console.log(`[Step 2] Clicking final 'Sign Up' button...`);
  const signupClicked = await evaluate(cdp, `(() => {
    const btn = document.querySelector('.signup-submit');
    if (btn) {
      btn.click();
      return true;
    }
    return false;
  })()`);

  if (!signupClicked) {
    throw new Error('Failed to click signup submit button!');
  }

  // 가입 완료 후 URL이 바뀌는 것을 명시적으로 대기 (최대 5초)
  console.log(`[Step 2] Waiting for signup page redirection...`);
  let redirected = false;
  for (let i = 0; i < 20; i++) {
    redirected = await evaluate(cdp, `!location.pathname.includes('/signup')`);
    if (redirected) break;
    await wait(300);
  }

  await wait(3500);
  await waitForPageReady(cdp);
  await wait(1000);
  console.log(`[Step 2] Physical signup flow completed!`);
  await wait(1500);

  // 3단계: 동물 유치원(PET) 전체 시연 및 미니게임 완수
  console.log(`[Step 3] Navigating to PET Intro Story...`);
  await evaluate(cdp, `location.href = "${BASE_URL}/story/pet/intro"`);
  await wait(1800); // 💡 Prevent V8 context destruction deadlocks during login session transition
  await waitForPageReady(cdp);
  await waitForStableStoryFrame(cdp);
  await wait(1800);

  console.log(`[Step 3] Driving PET story flow (Intro -> Train1 -> Discovery -> Train2 -> Complete)...`);
  const petResult = await drivePetStory(cdp);
  console.log(`[Step 3] PET story flow completed: ${petResult.reason}`);
  await wait(2000);

  // 4단계: 우체국(MNIST) 본편 진행
  console.log(`[Step 4] Navigating to MNIST Core Story...`);
  await evaluate(cdp, `location.href = "${BASE_URL}/story/MNIST"`);
  await wait(1800);
  await waitForPageReady(cdp);
  await waitForStableStoryFrame(cdp);
  await wait(1800);

  console.log(`[Step 4] Driving MNIST core story...`);
  let driveResult = await driveStory(cdp);
  console.log(`[Step 4] MNIST core story completed: ${driveResult.reason}`);
  await wait(2000);

  // 5단계: 마을 사무소(RAG) 본편 진행
  console.log(`[Step 5] Navigating to RAG Core Story...`);
  await evaluate(cdp, `location.href = "${BASE_URL}/story/RAG"`);
  await wait(1800);
  await waitForPageReady(cdp);
  await waitForStableStoryFrame(cdp);
  await wait(1800);

  console.log(`[Step 5] Driving RAG core story...`);
  driveResult = await driveStory(cdp);
  console.log(`[Step 5] RAG core story completed: ${driveResult.reason}`);
  await wait(2000);

  // 6단계: 감동의 대단원 엔딩(Ending) 스토리 완주
  console.log(`[Step 6] Navigating to Ending Story...`);
  await evaluate(cdp, `location.href = "${BASE_URL}/story/ending"`);
  await wait(1800);
  await waitForPageReady(cdp);
  await waitForStableStoryFrame(cdp);
  await wait(3000);

  console.log(`[Step 6] Driving Ending story...`);
  driveResult = await driveStory(cdp);
  console.log(`[Step 6] Ending story completed: ${driveResult.reason}`);
  await wait(3000);

  return { auth, driveResult };
}

async function encodeVideo() {
  await new Promise((resolveEncode, rejectEncode) => {
    const ffmpeg = spawn('ffmpeg', [
      '-y',
      '-framerate', String(FPS),
      '-i', join(FRAMES_DIR, 'frame_%05d.png'),
      '-c:v', 'libvpx',
      '-b:v', '3M', 
      '-crf', '22',  
      '-vf', 'format=yuv420p',
      OUTPUT_FILE,
    ], { stdio: ['ignore', 'pipe', 'pipe'] });

    let stderr = '';
    ffmpeg.stderr.on('data', (chunk) => { stderr += chunk.toString(); });
    ffmpeg.on('exit', (code) => {
      if (code === 0) resolveEncode();
      else rejectEncode(new Error(stderr));
    });
  });
}

async function runPhase(port, isWarmup) {
  let cdp;
  let chromeProcess;
  try {
    chromeProcess = spawn(CHROME, [
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${USER_DATA_DIR}`,
      '--hide-scrollbars',
      '--autoplay-policy=no-user-gesture-required',
      '--disable-features=Translate,MediaRouter',
      '--disable-notifications',
      '--no-first-run',
      '--no-default-browser-check',
      '--window-position=0,0',
      `--window-size=${WIDTH},${HEIGHT}`,
      '--start-fullscreen', // Prepares F11 fullscreen setup
      '--ignore-certificate-errors', // SSL bypass to guarantee sessions
      '--disable-web-security', // web-security bypass
      '--allow-running-insecure-content', // hybrid contents bypass
      'about:blank',
    ], { stdio: ['ignore', 'ignore', 'ignore'] });

    await wait(3000);

    cdp = await attachToPage(port);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');

    // Preload heavy story assets before visible recording frames are allowed.
    await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `(() => {
        const preloads = [
          '/images/backgrounds/town_entry.webp',
          '/images/backgrounds/animal_shelter_background.webp',
          '/images/backgrounds/post_office_inside.webp',
          '/images/backgrounds/town_square.webp',
          '/images/backgrounds/office_inside.webp',
          '/images/backgrounds/mnist_robot_room.webp'
        ];
        preloads.forEach(src => {
          const img = new Image();
          img.src = src;
        });
      })()`
    });

    let stopCapture;
    if (!isWarmup) {
      console.log(`[Phase: Record] Starting frame capture...`);
      isTransitioning = true;
      stopCapture = await startFrameCapture(cdp);
    } else {
      console.log(`[Phase: Warmup] Skipping frame capture to cache all assets.`);
    }

    console.log(`[Phase: ${isWarmup ? 'Warmup' : 'Record'}] Launching headful sequential playthrough...`);
    const result = await runSequentialPlaythrough(cdp, isWarmup);

    let frames = 0;
    if (!isWarmup && stopCapture) {
      frames = await stopCapture();
      console.log(`[Phase: Record] Total frames captured: ${frames}`);
    }

    return { auth: result.auth, driveResult: result.driveResult, frames };
  } finally {
    if (cdp) {
      try { cdp.close(); } catch (e) {}
    }
    if (chromeProcess) {
      try { chromeProcess.kill(); } catch (e) {}
    }
    await wait(3000); 
  }
}

async function main() {
  if (!existsSync(CHROME)) throw new Error(`Chrome not found: ${CHROME}`);
  
  console.log('Preparing temporary work and output directories...');
  try {
    await rm(FRAMES_DIR, { recursive: true, force: true });
  } catch (e) {
    console.warn('Frames dir cleanup failed:', e.message);
  }
  try {
    await rm(USER_DATA_DIR, { recursive: true, force: true });
  } catch (e) {
    console.warn('User data dir cleanup skipped:', e.message);
  }
  await mkdir(FRAMES_DIR, { recursive: true });
  await mkdir(USER_DATA_DIR, { recursive: true });
  await mkdir(OUT_DIR, { recursive: true });

  const port = 9229 + Math.floor(Math.random() * 1000);

  // Phase 1: Cache Warming Run
  console.log('\n=======================================');
  console.log('   PHASE 1: RUN WARMUP (CACHE PRE-LOAD) ');
  console.log('=======================================');
  await runPhase(port, true);

  // Phase 2: Pristine Record Run
  console.log('\n=======================================');
  console.log('   PHASE 2: RUN RECORD (PRISTINE VIDEO) ');
  console.log('=======================================');
  await rm(FRAMES_DIR, { recursive: true, force: true });
  await mkdir(FRAMES_DIR, { recursive: true });

  const recordResult = await runPhase(port, false);

  // Phase 3: Video Encoding
  console.log('\n=======================================');
  console.log('   PHASE 3: ENCODING WEB-OPTIMIZED WEBM ');
  console.log('=======================================');
  await encodeVideo();

  // Phase 4: Finalize Logs & Cleanup
  console.log('Writing playthrough completion metadata logs...');
  await writeFile(LOG_FILE, JSON.stringify({
    baseUrl: BASE_URL,
    outputFile: OUTPUT_FILE,
    frames: recordResult.frames,
    fps: FPS,
    auth: recordResult.auth,
    driveResult: recordResult.driveResult,
    createdAt: new Date().toISOString(),
  }, null, 2), 'utf8');

  console.log('Cleaning up frames and user profile workspace directories...');
  try {
    await rm(FRAMES_DIR, { recursive: true, force: true });
    await rm(USER_DATA_DIR, { recursive: true, force: true });
  } catch (e) {
    console.warn('Cleanup warning:', e.message);
  }

  console.log('\n=======================================');
  console.log(` SUCCESS: Playthrough video saved to:`);
  console.log(` ${OUTPUT_FILE}`);
  console.log('=======================================');
}

main().catch((error) => {
  console.error('Fatal execution error:', error);
  process.exit(1);
});


