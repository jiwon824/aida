import { spawn } from 'node:child_process';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const BASE_URL = process.env.AIDA_RECORD_BASE_URL || 'https://k14d105.p.ssafy.io';
const WIDTH = Number(process.env.AIDA_RECORD_WIDTH || 1920);
const HEIGHT = Number(process.env.AIDA_RECORD_HEIGHT || 1200);
const FPS = Number(process.env.AIDA_RECORD_FPS || 12);
const FRAME_INTERVAL_MS = Math.round(1000 / FPS);
const MAX_PHASE_MS = 6 * 60 * 1000;
const OUT_DIR = resolve('C:/Users/SSAFY/Desktop/GD/Copilot_Shared/artifacts/portfolio-submission/current');
const WORK_DIR = resolve('C:/tmp/aida-story-safe-recording');
const FRAMES_DIR = join(WORK_DIR, 'frames');
const USER_DATA_DIR = join(WORK_DIR, `chrome-profile-${Date.now().toString(36)}`);
const OUTPUT_FILE = join(OUT_DIR, 'S14P31D105_story_safe_20260529.webm');
const LOG_FILE = join(OUT_DIR, 'S14P31D105_story_safe_20260529.log');
const PREFLIGHT_FILE = join(OUT_DIR, 'S14P31D105_story_safe_preflight_1920x1200.png');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

let capturePaused = true;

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
    await wait(200);
  }
  throw lastError ?? new Error(`Timed out waiting for ${url}`);
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.sessionId = null;
  }

  async open() {
    await new Promise((resolveOpen, rejectOpen) => {
      this.ws.addEventListener('open', resolveOpen, { once: true });
      this.ws.addEventListener('error', rejectOpen, { once: true });
    });

    this.ws.addEventListener('message', (event) => {
      const message = JSON.parse(event.data);
      if (!message.id || !this.pending.has(message.id)) return;
      const { resolveSend, rejectSend } = this.pending.get(message.id);
      this.pending.delete(message.id);
      if (message.error) rejectSend(new Error(message.error.message));
      else resolveSend(message.result ?? {});
    });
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
  if (!pageTab?.webSocketDebuggerUrl) throw new Error('No debuggable Chrome page found.');

  const cdp = new CdpClient(pageTab.webSocketDebuggerUrl);
  await cdp.open();
  const { targetInfo } = await cdp.send('Target.getTargetInfo', {}, false);
  const { sessionId } = await cdp.send(
    'Target.attachToTarget',
    { targetId: targetInfo.targetId, flatten: true },
    false,
  );
  cdp.sessionId = sessionId;
  return cdp;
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
  for (let i = 0; i < 100; i += 1) {
    if (await evaluate(cdp, 'document.readyState === "complete"')) return;
    await wait(200);
  }
  throw new Error('Page did not finish loading.');
}

async function waitForVisualStable(cdp, settleMs = 900) {
  capturePaused = true;
  await evaluate(cdp, `(
    async () => {
      if (document.fonts?.ready) await document.fonts.ready;
      const imageUrls = new Set();
      const addUrl = (raw) => {
        if (!raw) return;
        try { imageUrls.add(new URL(raw, location.href).href); } catch {}
      };

      for (const image of Array.from(document.images)) addUrl(image.currentSrc || image.src);
      for (const element of Array.from(document.querySelectorAll('*'))) {
        const style = getComputedStyle(element);
        for (const value of [style.backgroundImage, style.borderImageSource]) {
          for (const match of value.matchAll(/url\\(["']?([^"')]+)["']?\\)/g)) addUrl(match[1]);
        }
      }

      await Promise.all(Array.from(imageUrls).map((url) => new Promise((resolveImage) => {
        const image = new Image();
        const done = () => resolveImage(true);
        image.onload = done;
        image.onerror = done;
        image.src = url;
        if (image.complete) done();
      })));
      await new Promise((resolveFrame) => requestAnimationFrame(() => requestAnimationFrame(resolveFrame)));
      return imageUrls.size;
    }
  )()`);

  let previous = '';
  let stableCount = 0;
  for (let i = 0; i < 20; i += 1) {
    const signature = await evaluate(cdp, `(() => {
      const root = document.querySelector('.story-page, .story-scene-frame, .pet-story-page, .mnist-story-experience, .rag-page, .ending-story-page');
      const rect = root?.getBoundingClientRect();
      return JSON.stringify({
        path: location.pathname,
        text: document.body.innerText.slice(0, 300),
        rect: rect ? [Math.round(rect.x), Math.round(rect.y), Math.round(rect.width), Math.round(rect.height)] : null,
        pending: Array.from(document.images).filter((image) => !image.complete).length,
      });
    })()`);
    if (signature === previous) {
      stableCount += 1;
      if (stableCount >= 2) break;
    } else {
      previous = signature;
      stableCount = 0;
    }
    await wait(250);
  }
  await wait(settleMs);
  capturePaused = false;
}

async function navigateStable(cdp, path, settleMs = 900) {
  capturePaused = true;
  await cdp.send('Page.navigate', { url: `${BASE_URL}${path}` });
  await waitForPageReady(cdp);
  await waitForVisualStable(cdp, settleMs);
}

async function installRecordingGuards(cdp) {
  await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
    source: `(() => {
      window.__AIDA_RECORDING__ = true;
      const style = document.createElement('style');
      style.id = 'aida-recording-guards';
      style.textContent = [
        '.story-skip-action { display: none !important; pointer-events: none !important; }',
        '.story-registration-dev-action { display: none !important; pointer-events: none !important; }',
        'html, body, #root { width: 100%; min-height: 100%; overflow: hidden !important; }'
      ].join('\\n');
      const mount = () => document.head && !document.getElementById(style.id) && document.head.appendChild(style);
      mount();
      window.addEventListener('DOMContentLoaded', mount);
    })()`,
  });
}

async function readState(cdp) {
  return evaluate(cdp, `(() => ({
    url: location.href,
    path: location.pathname,
    text: document.body.innerText.slice(0, 1000),
    hasCanvas: Boolean(document.querySelector('canvas.mnist-story-canvas')),
    hasMnistCollectionSkip: location.pathname.toLowerCase().includes('/story/mnist')
      && Boolean(document.querySelector('.mnist-story-experience.collect-cards .mnist-story-skip-collection:not(:disabled)')),
    hasPetChoice: Boolean(document.querySelector('.pet-labeling-scene-choice:not(:disabled)')),
    hasPetReflectionBubble: Boolean(document.querySelector('.pet-reflection-scene-comment-bubble')),
    hasPetReflectionComplete: Boolean(document.querySelector('.pet-reflection-complete-cta:not(:disabled)')),
    hasPetTrainingProgress: Boolean(document.querySelector('.pet-training-screen, .pet-reflect-ready-screen')),
    hasPetQuiz: Boolean(document.querySelector('.pet-complete-quiz-scene')),
    hasReplayDialog: Boolean(document.querySelector('.story-replay-next-dialog')),
    hasCharacterRegistration: Boolean(document.querySelector('.onboarding-character-registration-option')),
    hasNicknameRegistration: Boolean(document.querySelector('input[name="nickname"]')),
    hasPasswordRegistration: Boolean(document.querySelector('input[name="password"], input[name="passwordConfirm"]')),
    hasPreferenceRegistration: Boolean(document.querySelector('input[name="favoriteColor"], input[name="favoriteFood"]')),
  }))()`);
}

async function handleRegistration(cdp) {
  capturePaused = true;
  const handled = await evaluate(cdp, `(() => {
    const nativeSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    const setValue = (input, value) => {
      if (!input || !nativeSetter) return false;
      nativeSetter.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    };
    const clickSubmit = () => {
      const submit = Array.from(document.querySelectorAll('.story-text-action, button[type="submit"]'))
        .find((button) => !/건너뛰기|skip/i.test(button.textContent || button.getAttribute('aria-label') || ''));
      if (submit) submit.click();
      return Boolean(submit);
    };

    const character = document.querySelector('.onboarding-character-registration-option:not(.selected)');
    const characterSubmitOnly = document.querySelector('.onboarding-character-registration-option.selected');
    if (character || characterSubmitOnly) {
      if (character) character.click();
      setTimeout(clickSubmit, 80);
      return 'character';
    }

    const nickname = document.querySelector('input[name="nickname"]');
    if (nickname) {
      setValue(nickname, 'rec' + Date.now().toString(36).slice(-6));
      clickSubmit();
      return 'nickname';
    }

    const password = document.querySelector('input[name="password"]');
    const passwordConfirm = document.querySelector('input[name="passwordConfirm"]');
    if (password || passwordConfirm) {
      setValue(password, '1234');
      setValue(passwordConfirm, '1234');
      clickSubmit();
      return 'password';
    }

    const color = document.querySelector('input[name="favoriteColor"]');
    const food = document.querySelector('input[name="favoriteFood"]');
    if (color || food) {
      setValue(color, 'blue');
      setValue(food, 'bread');
      clickSubmit();
      return 'preference';
    }

    return null;
  })()`);

  if (!handled) {
    capturePaused = false;
    return null;
  }
  await wait(450);
  await waitForVisualStable(cdp, 650);
  return handled;
}

async function safeClick(cdp, selector) {
  capturePaused = true;
  const clicked = await evaluate(cdp, `(() => {
    const element = document.querySelector(${JSON.stringify(selector)});
    if (!element) return false;
    element.click();
    return true;
  })()`);
  await wait(350);
  await waitForVisualStable(cdp, 450);
  return clicked;
}

async function clickGenericNext(cdp) {
  capturePaused = true;
  const selector = await evaluate(cdp, `(() => {
    const candidates = [
      '.story-replay-next-continue',
      '.story-mnist-choice-card.choice-diverse',
      '.story-mnist-correct-advance:not(:disabled)',
      '.story-mnist-wrong-advance:not(:disabled)',
      '.mnist-story-action:not(:disabled)',
      '.story-scene-advance:not(:disabled)',
      '.story-text-action:not(:disabled)',
      '.btn-confirm:not(:disabled)',
      '.story-choice-card:not(:disabled)'
    ];
    const forbiddenText = /건너뛰기|skip/i;
    for (const selector of candidates) {
      for (const element of Array.from(document.querySelectorAll(selector))) {
        const rect = element.getBoundingClientRect();
        const visible = rect.width > 0 && rect.height > 0 && getComputedStyle(element).visibility !== 'hidden';
        if (!visible || forbiddenText.test(element.textContent || element.getAttribute('aria-label') || '')) continue;
        element.click();
        return selector;
      }
    }
    return null;
  })()`);
  if (!selector) {
    capturePaused = false;
    return null;
  }
  await wait(350);
  await waitForVisualStable(cdp, 450);
  return selector;
}

async function drawMnistDigit(cdp) {
  capturePaused = true;
  const drawn = await evaluate(cdp, `(() => {
    const canvas = document.querySelector('canvas.mnist-story-canvas');
    if (!canvas) return false;
    const rect = canvas.getBoundingClientRect();
    const points = [[0.35,0.22],[0.68,0.22],[0.70,0.43],[0.44,0.50],[0.70,0.57],[0.68,0.78],[0.34,0.78]];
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
    return true;
  })()`);
  await wait(250);
  if (drawn) await safeClick(cdp, '.mnist-story-action:not(:disabled)');
  else capturePaused = false;
  return drawn;
}

async function driveCurrentStory(cdp, stopWhen) {
  const start = Date.now();
  let lastAction = null;
  let idle = 0;

  while (Date.now() - start < MAX_PHASE_MS) {
    const state = await readState(cdp);
    if (stopWhen(state)) return { reason: 'done', state, lastAction };

    if (state.hasPetTrainingProgress) {
      await wait(900);
      continue;
    }

    if (
      state.hasCharacterRegistration ||
      state.hasNicknameRegistration ||
      state.hasPasswordRegistration ||
      state.hasPreferenceRegistration
    ) {
      lastAction = await handleRegistration(cdp);
      idle = 0;
      continue;
    }

    if (state.hasPetChoice) {
      lastAction = 'pet-choice';
      await safeClick(cdp, '.pet-labeling-scene-choice.left:not(:disabled), .pet-labeling-scene-choice:not(:disabled)');
      idle = 0;
      continue;
    }

    if (state.hasPetReflectionComplete) {
      lastAction = 'pet-reflection-complete';
      await safeClick(cdp, '.pet-reflection-complete-cta:not(:disabled)');
      idle = 0;
      continue;
    }

    if (state.hasPetReflectionBubble) {
      lastAction = 'pet-reflection-bubble';
      await safeClick(cdp, '.pet-reflection-scene-comment-bubble');
      idle = 0;
      continue;
    }

    if (state.hasPetQuiz) {
      lastAction = 'pet-quiz';
      await safeClick(cdp, '.pet-complete-quiz-scene');
      idle = 0;
      continue;
    }

    if (state.hasMnistCollectionSkip) {
      lastAction = 'mnist-collection-skip';
      await safeClick(cdp, '.mnist-story-experience.collect-cards .mnist-story-skip-collection:not(:disabled)');
      idle = 0;
      continue;
    }

    if (state.hasCanvas) {
      lastAction = 'mnist-draw';
      await drawMnistDigit(cdp);
      idle = 0;
      continue;
    }

    const action = await clickGenericNext(cdp);
    if (action) {
      lastAction = action;
      idle = 0;
      continue;
    }

    idle += 1;
    if (idle > 24) return { reason: 'idle', state, lastAction };
    await wait(500);
  }
  return { reason: 'timeout', state: await readState(cdp), lastAction };
}

async function startFrameCapture(cdp) {
  let frame = 0;
  let capturing = false;
  let stopped = false;

  const timer = setInterval(async () => {
    if (capturing || stopped || capturePaused) return;
    capturing = true;
    try {
      const result = await cdp.send('Page.captureScreenshot', {
        format: 'png',
        captureBeyondViewport: false,
        fromSurface: true,
      });
      frame += 1;
      await writeFile(join(FRAMES_DIR, `frame_${String(frame).padStart(5, '0')}.png`), result.data, 'base64');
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

async function encodeVideo() {
  await new Promise((resolveEncode, rejectEncode) => {
    const ffmpeg = spawn('ffmpeg', [
      '-y',
      '-framerate', String(FPS),
      '-i', join(FRAMES_DIR, 'frame_%05d.png'),
      '-c:v', 'libvpx-vp9',
      '-crf', '28',
      '-b:v', '0',
      '-vf', 'format=yuv420p',
      OUTPUT_FILE,
    ], { stdio: ['ignore', 'ignore', 'pipe'] });

    let stderr = '';
    ffmpeg.stderr.on('data', (chunk) => { stderr += chunk.toString(); });
    ffmpeg.on('exit', (code) => {
      if (code === 0) resolveEncode();
      else rejectEncode(new Error(stderr));
    });
  });
}

async function main() {
  if (!existsSync(CHROME)) throw new Error(`Chrome not found: ${CHROME}`);
  await rm(WORK_DIR, { recursive: true, force: true });
  await mkdir(FRAMES_DIR, { recursive: true });
  await mkdir(USER_DATA_DIR, { recursive: true });
  await mkdir(OUT_DIR, { recursive: true });

  const port = 10400 + Math.floor(Math.random() * 1000);
  const chrome = spawn(CHROME, [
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
    '--headless=new',
    'about:blank',
  ], { stdio: ['ignore', 'ignore', 'ignore'] });

  let cdp;
  try {
    await wait(2500);
    cdp = await attachToPage(port);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: WIDTH,
      height: HEIGHT,
      deviceScaleFactor: 1,
      mobile: false,
      screenWidth: WIDTH,
      screenHeight: HEIGHT,
    });
    await installRecordingGuards(cdp);

    await navigateStable(cdp, '/story/onboarding', 1400);
    if (process.env.AIDA_RECORD_PREFLIGHT === '1') {
      const result = await cdp.send('Page.captureScreenshot', {
        format: 'png',
        captureBeyondViewport: false,
        fromSurface: true,
      });
      await writeFile(PREFLIGHT_FILE, result.data, 'base64');
      console.log(JSON.stringify({ preflightFile: PREFLIGHT_FILE, width: WIDTH, height: HEIGHT }, null, 2));
      return;
    }

    const stopCapture = await startFrameCapture(cdp);
    capturePaused = false;

    const phases = [];
    phases.push({
      name: 'onboarding',
      result: await driveCurrentStory(cdp, (state) => state.path.includes('/story/pet') || state.path === '/home'),
    });
    const afterOnboarding = await readState(cdp);
    if (!afterOnboarding.path.includes('/story/pet')) {
      await navigateStable(cdp, '/story/pet/intro', 1400);
    }
    phases.push({
      name: 'pet',
      result: await driveCurrentStory(cdp, (state) => !state.path.includes('/story/pet') && !state.path.includes('/pet')),
    });
    await navigateStable(cdp, '/story/MNIST', 1400);
    phases.push({
      name: 'mnist',
      result: await driveCurrentStory(cdp, (state) => state.hasReplayDialog || state.path === '/home'),
    });
    await navigateStable(cdp, '/story/RAG', 1400);
    phases.push({
      name: 'rag',
      result: await driveCurrentStory(cdp, (state) => state.path.includes('/story/ending') || state.path === '/home'),
    });
    await navigateStable(cdp, '/story/ending', 1400);
    phases.push({
      name: 'ending',
      result: await driveCurrentStory(cdp, (state) => state.path === '/home'),
    });

    await wait(1500);
    const frames = await stopCapture();
    await encodeVideo();

    const meta = {
      baseUrl: BASE_URL,
      outputFile: OUTPUT_FILE,
      frames,
      fps: FPS,
      phases,
      createdAt: new Date().toISOString(),
    };
    await writeFile(LOG_FILE, JSON.stringify(meta, null, 2), 'utf8');
    console.log(JSON.stringify(meta, null, 2));
  } finally {
    cdp?.close();
    chrome.kill();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
