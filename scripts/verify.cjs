const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9223;
const BASE = 'http://127.0.0.1:4173';
const OUT = path.join(process.cwd(), '.verify');
fs.mkdirSync(OUT, { recursive: true });

const profile = path.join(process.env.TEMP || process.cwd(), `letter-chrome-${Date.now()}`);
const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    '--remote-allow-origins=*',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--hide-scrollbars',
    '--window-size=1440,1000',
    `--user-data-dir=${profile}`,
    BASE,
  ],
  { stdio: 'ignore' }
);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getTarget() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const list = await response.json();
      const page = list.find((item) => item.type === 'page' && item.url.startsWith(BASE));
      if (page) return page;
    } catch {
      // Chrome is still starting.
    }
    await sleep(250);
  }
  throw new Error('Could not find Chrome target');
}

const errors = [];
const warnings = [];
let nextId = 1;
const pending = new Map();

function send(ws, method, params = {}) {
  const id = nextId++;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
  });
}

async function evaluate(ws, expression, awaitPromise = false) {
  const result = await send(ws, 'Runtime.evaluate', {
    expression,
    awaitPromise,
    returnByValue: true,
    userGesture: true,
  });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.text || 'Evaluation failed');
  }
  return result.result?.value;
}

async function waitFor(ws, expression, timeout = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (await evaluate(ws, expression)) return true;
    await sleep(200);
  }
  return false;
}

async function screenshot(ws, name, options = {}) {
  const result = await send(ws, 'Page.captureScreenshot', {
    format: 'png',
    fromSurface: true,
    captureBeyondViewport: false,
    ...options,
  });
  const target = path.join(OUT, name);
  fs.writeFileSync(target, Buffer.from(result.data, 'base64'));
  console.log('screenshot:', target);
}

async function main() {
  const target = await getTarget();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });

  ws.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
      return;
    }
    if (message.method === 'Runtime.exceptionThrown') {
      errors.push(message.params.exceptionDetails?.text || 'Unknown exception');
    }
    if (message.method === 'Runtime.consoleAPICalled') {
      const text = (message.params.args || [])
        .map((arg) => arg.value || arg.description || arg.type)
        .join(' ');
      if (message.params.type === 'error') errors.push(text);
      else if (message.params.type === 'warning') warnings.push(text);
    }
    if (message.method === 'Log.entryAdded') {
      const entry = message.params.entry;
      if (entry.level === 'error') errors.push(entry.text);
      if (entry.level === 'warning') warnings.push(entry.text);
    }
  });

  await send(ws, 'Page.enable');
  await send(ws, 'Runtime.enable');
  await send(ws, 'Log.enable');
  await send(ws, 'Page.setLifecycleEventsEnabled', { enabled: true });
  await send(ws, 'Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false,
  });

  await waitFor(ws, 'document.querySelector(".open-letter-button") !== null');
  await sleep(900);
  console.log('title:', await evaluate(ws, 'document.title'));
  console.log('envelope shown:', await evaluate(ws, '!!document.querySelector(".envelope-art")'));
  console.log(
    'pre-open audio:',
    JSON.stringify(
      await evaluate(
        ws,
        `(() => {
          const a = document.querySelector('#narration-audio');
          return a ? { paused: a.paused, currentTime: a.currentTime, readyState: a.readyState } : null;
        })()`
      )
    )
  );
  await screenshot(ws, '01-envelope.png');

  // Open the password sheet and enter the default password.
  await evaluate(ws, 'document.querySelector(".open-letter-button").click()');
  await waitFor(ws, '!!document.querySelector("#letter-password")');
  await screenshot(ws, '02-password.png');
  await evaluate(
    ws,
    `(() => {
      const input = document.querySelector('#letter-password');
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(input, '18092024');
      input.dispatchEvent(new Event('input', { bubbles: true }));
      return input.value;
    })()`
  );
  await sleep(150);
  await evaluate(ws, 'document.querySelector(".access-unlock").click()');

  const letterEntered = await waitFor(ws, '!!document.querySelector(".letter")', 12000);
  console.log('letter entered:', letterEntered);
  await sleep(1800);
  await screenshot(ws, '03-letter-top.png');

  const summary = await evaluate(
    ws,
    `(() => ({
      moments: document.querySelectorAll('.letter-moment').length,
      blocks: document.querySelectorAll('.letter-block').length,
      words: document.querySelectorAll('.letter-word').length,
      sentences: document.querySelectorAll('.letter-sentence').length,
      photos: document.querySelectorAll('.scrapbook-photo').length,
      player: !!document.querySelector('.audio-player'),
      bodyWidth: document.body.scrollWidth,
      viewportWidth: window.innerWidth,
      scrollHeight: document.body.scrollHeight,
      lastText: [...document.querySelectorAll('.letter-block')].at(-1)?.innerText,
      closing: document.querySelector('.closing-thanks')?.innerText,
      signature: document.querySelector('.closing-signature__text')?.innerText,
      readAgain: document.querySelector('.read-again')?.innerText,
      audioReady: (() => {
        const a = document.querySelector('#narration-audio');
        return a ? { src: a.getAttribute('src'), readyState: a.readyState, duration: Number.isFinite(a.duration) ? Math.round(a.duration * 100) / 100 : null, paused: a.paused, currentTime: Math.round(a.currentTime * 100) / 100 } : null;
      })(),
      playerStatus: document.querySelector('.audio-player__label')?.innerText,
      sync: document.querySelector('.sync-state')?.innerText || null,
      fontLoaded: document.fonts.check('16px Caveat'),
      playerRect: (() => {
        const r = document.querySelector('.audio-player')?.getBoundingClientRect();
        return r ? { left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width) } : null;
      })(),
    }))()`
  );
  console.log('summary:', JSON.stringify(summary, null, 2));

  await sleep(2200);
  console.log(
    'autoplay:',
    JSON.stringify(
      await evaluate(
        ws,
        `(() => {
          const a = document.querySelector('#narration-audio');
          const current = document.querySelector('.letter-word.is-current');
          return {
            status: document.querySelector('.audio-player__label')?.innerText,
            currentTime: a ? Math.round(a.currentTime * 100) / 100 : null,
            paused: a?.paused,
            ended: a?.ended,
            currentWord: current?.innerText || null,
            currentOrdinal: current ? Number(current.dataset.wordOrdinal) : null,
            activeWords: document.querySelectorAll('.letter-word.is-current').length,
            spokenWords: document.querySelectorAll('.letter-word.is-spoken').length,
            activeSentence: document.querySelectorAll('.letter-sentence.is-active-sentence').length,
            sync: document.querySelector('.sync-state')?.innerText || null
          };
        })()`
      )
    )
  );

  // Pause and resume through the actual controls.
  const beforePause = await evaluate(ws, `document.querySelector('#narration-audio')?.currentTime || 0`);
  await evaluate(ws, 'document.querySelector(".audio-primary")?.click()');
  await sleep(700);
  console.log(
    'paused:',
    JSON.stringify(
      await evaluate(
        ws,
        `(() => {
          const a = document.querySelector('#narration-audio');
          return {
            status: document.querySelector('.audio-player__label')?.innerText,
            paused: a?.paused,
            currentTime: a ? Math.round(a.currentTime * 100) / 100 : null
          };
        })()`
      )
    )
  );
  await evaluate(ws, 'document.querySelector(".audio-primary")?.click()');
  await sleep(2200);
  console.log(
    'resumed:',
    JSON.stringify(
      await evaluate(
        ws,
        `(() => {
          const a = document.querySelector('#narration-audio');
          return {
            status: document.querySelector('.audio-player__label')?.innerText,
            currentTime: a ? Math.round(a.currentTime * 100) / 100 : null,
            advanced: a ? a.currentTime > ${JSON.stringify(beforePause)} : false,
            currentWord: document.querySelector('.letter-word.is-current')?.innerText || null,
            currentOrdinal: Number(document.querySelector('.letter-word.is-current')?.dataset.wordOrdinal ?? -1),
            spokenWords: document.querySelectorAll('.letter-word.is-spoken').length
          };
        })()`
      )
    )
  );

  // Seek to the middle and confirm that the highlight jumps with the audio.
  await evaluate(
    ws,
    `(() => {
      const track = document.querySelector('.audio-player__track');
      if (!track) return false;
      const r = track.getBoundingClientRect();
      track.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + r.width * 0.5, clientY: r.top + r.height / 2 }));
      return true;
    })()`
  );
  await sleep(900);
  console.log(
    'seek-middle:',
    JSON.stringify(
      await evaluate(
        ws,
        `(() => {
          const a = document.querySelector('#narration-audio');
          const current = document.querySelector('.letter-word.is-current');
          return {
            currentTime: a ? Math.round(a.currentTime * 100) / 100 : null,
            duration: a?.duration,
            currentWord: current?.innerText || null,
            currentOrdinal: current ? Number(current.dataset.wordOrdinal) : null,
            status: document.querySelector('.audio-player__label')?.innerText
          };
        })()`
      )
    )
  );

  // Pause before touring the photos so automatic reading does not scroll away.
  await evaluate(
    ws,
    `(() => {
      const label = document.querySelector('.audio-player__label')?.innerText || '';
      if (/reading|warming/i.test(label)) document.querySelector('.audio-primary')?.click();
      return label;
    })()`
  );
  await sleep(600);

  // Visit every photo so lazy images have a chance to load.
  await evaluate(ws, `document.documentElement.style.scrollBehavior = 'auto'`);
  for (let index = 0; index < 5; index += 1) {
    await evaluate(
      ws,
      `document.querySelectorAll('.scrapbook-photo')[${index}]?.scrollIntoView({ block: 'center' })`
    );
    await sleep(1100);
  }
  await sleep(500);
  await evaluate(ws, `document.documentElement.style.scrollBehavior = ''`);

  // The journey slot is a muted portrait clip. Check autoplay in view,
  // auto-pause when it leaves the viewport, and the manual toggle.
  await evaluate(ws, `document.documentElement.style.scrollBehavior = 'auto'`);
  const centerVideo = () =>
    evaluate(
      ws,
      `(() => {
        const photo = document.querySelector('.scrapbook-photo--video');
        if (!photo) return null;
        const rect = photo.getBoundingClientRect();
        window.scrollTo({
          top: window.scrollY + rect.top - Math.max(0, (window.innerHeight - rect.height) / 2),
          behavior: 'auto'
        });
        return { top: Math.round(rect.top), height: Math.round(rect.height) };
      })()`
    );
  await centerVideo();
  await sleep(1400);
  const readVideo = () =>
    evaluate(
      ws,
      `(() => {
        const video = document.querySelector('.scrapbook-photo--video video');
        const toggle = document.querySelector('.photo-video-toggle');
        const rect = video?.getBoundingClientRect();
        return video
          ? {
              src: video.getAttribute('src'),
              poster: video.getAttribute('poster'),
              readyState: video.readyState,
              w: video.videoWidth,
              h: video.videoHeight,
              paused: video.paused,
              muted: video.muted,
              loop: video.loop,
              playsInline: video.playsInline,
              toggle: !!toggle,
              toggleLabel: toggle?.getAttribute('aria-label'),
              rect: rect
                ? {
                    top: Math.round(rect.top),
                    bottom: Math.round(rect.bottom),
                    inView: rect.top < window.innerHeight && rect.bottom > 0
                  }
                : null
            }
          : null;
      })()`
    );
  console.log('video-in-view:', JSON.stringify(await readVideo(), null, 2));
  await screenshot(ws, '03b-video-memory.png');

  await evaluate(
    ws,
    `document.querySelector('[data-moment-id="finale"]')?.scrollIntoView({ block: 'center', behavior: 'instant' })`
  );
  await sleep(900);
  console.log('video-out-of-view:', JSON.stringify(await readVideo()));

  await centerVideo();
  await sleep(1000);
  console.log('video-back-in-view:', JSON.stringify(await readVideo()));

  await evaluate(ws, `document.querySelector('.photo-video-toggle')?.click()`);
  await sleep(500);
  console.log('video-paused-by-button:', JSON.stringify(await readVideo()));
  await evaluate(ws, `document.querySelector('.photo-video-toggle')?.click()`);
  await sleep(700);
  console.log('video-resumed-by-button:', JSON.stringify(await readVideo()));
  await evaluate(ws, `document.documentElement.style.scrollBehavior = ''`);

  const mediaState = await evaluate(
    ws,
    `[...document.querySelectorAll('.scrapbook-photo__frame img, .scrapbook-photo__frame video')].map((media) => {
      const isVideo = media.tagName === 'VIDEO';
      return {
        kind: isVideo ? 'video' : 'image',
        src: media.getAttribute('src'),
        loaded: isVideo ? media.readyState >= 1 : media.complete,
        w: isVideo ? media.videoWidth : media.naturalWidth,
        h: isVideo ? media.videoHeight : media.naturalHeight
      };
    })`
  );
  console.log('media:', JSON.stringify(mediaState, null, 2));

  // Open the player settings at a nice section of the letter.
  await evaluate(ws, `document.querySelector('[data-moment-id="first-sight"]')?.scrollIntoView({ block: 'center' })`);
  await sleep(500);
  await evaluate(ws, 'document.querySelector(".audio-player__settings-button")?.click()');
  await sleep(1200);
  console.log(
    'settings-panel:',
    JSON.stringify(
      await evaluate(
        ws,
        `(() => {
          const player = document.querySelector('.audio-player');
          const el = document.querySelector('.audio-settings');
          const r = el?.getBoundingClientRect();
          const cs = el ? getComputedStyle(el) : null;
          return {
            exists: !!el,
            expanded: player?.classList.contains('is-expanded'),
            height: r ? Math.round(r.height) : null,
            top: r ? Math.round(r.top) : null,
            bottom: r ? Math.round(r.bottom) : null,
            width: r ? Math.round(r.width) : null,
            left: r ? Math.round(r.left) : null,
            opacity: cs?.opacity,
            visibility: cs?.visibility,
            display: cs?.display,
            overflow: cs?.overflow,
            playerHeight: player ? Math.round(player.getBoundingClientRect().height) : null,
            playerBottom: player ? Math.round(player.getBoundingClientRect().bottom) : null,
            panelText: el?.innerText?.slice(0, 160),
            hasVoiceSelect: !!el?.querySelector('#voice-select'),
            hasRecordingCard: !!el?.querySelector('.recording-card'),
            recordingText: el?.querySelector('.recording-card')?.innerText || null,
            syncText: el?.querySelector('.sync-state')?.innerText || null
          };
        })()`
      )
    )
  );
  await screenshot(ws, '04-player-settings.png');
  console.log(
    'audio-controls:',
    JSON.stringify(
      await evaluate(
        ws,
        `(() => {
          const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
          const speed = document.querySelector('input[aria-label="Narration speed"]');
          const volume = document.querySelector('input[aria-label="Narration volume"]');
          setter.call(speed, '1.2');
          speed.dispatchEvent(new Event('input', { bubbles: true }));
          setter.call(volume, '0.55');
          volume.dispatchEvent(new Event('input', { bubbles: true }));
          const a = document.querySelector('#narration-audio');
          const values = { speed: a?.playbackRate, volume: a?.volume, speedValue: speed.value, volumeValue: volume.value };
          setter.call(speed, '0.9');
          speed.dispatchEvent(new Event('input', { bubbles: true }));
          setter.call(volume, '1');
          volume.dispatchEvent(new Event('input', { bubbles: true }));
          return values;
        })()`
      )
    )
  );
  await evaluate(
    ws,
    `document.querySelector('.audio-player__actions .icon-button[aria-label^="Turn music"]')?.click()`
  );
  await sleep(350);
  console.log(
    'music-off:',
    await evaluate(
      ws,
      `document.querySelector('.audio-player__actions .icon-button[aria-label^="Turn music"]')?.getAttribute('aria-label')`
    )
  );
  await evaluate(
    ws,
    `document.querySelector('.audio-player__actions .icon-button[aria-label^="Turn music"]')?.click()`
  );
  await sleep(350);
  console.log(
    'music-on:',
    await evaluate(
      ws,
      `document.querySelector('.audio-player__actions .icon-button[aria-label^="Turn music"]')?.getAttribute('aria-label')`
    )
  );
  await evaluate(ws, 'document.querySelector(".audio-settings .icon-button")?.click()');
  await sleep(300);

  // The finale, closing lines, signature and final photo.
  await evaluate(ws, `document.querySelector('[data-moment-id="finale"]')?.scrollIntoView({ block: 'center' })`);
  await sleep(900);
  await screenshot(ws, '05-finale.png');
  console.log(
    'finale:',
    JSON.stringify(
      await evaluate(
        ws,
        `(() => {
          const section = document.querySelector('[data-moment-id="finale"]');
          const r = section?.getBoundingClientRect();
          return {
            status: document.querySelector('.audio-player__label')?.innerText,
            activeWords: document.querySelectorAll('.letter-word.is-current').length,
            spokenWords: document.querySelectorAll('.letter-word.is-spoken').length,
            finalePhotoLoaded: document.querySelector('.moment--finale .scrapbook-photo img')?.complete || false,
            readAgainVisible: !!document.querySelector('.read-again'),
            signature: document.querySelector('.closing-signature__text')?.innerText,
            rect: r ? { top: Math.round(r.top), bottom: Math.round(r.bottom), height: Math.round(r.height) } : null
          };
        })()`
      )
    )
  );

  // Check a few landmarks from the letter.
  const landmarks = await evaluate(
    ws,
    `(() => {
      const text = document.querySelector('.letter')?.innerText || '';
      return {
        saiyaan: text.includes('SAIYAAAAANNNNNNNNNN'),
        ragebait: text.includes('CERTIFIED RAGEBAITER'),
        tenThousands: text.includes('10 THOUSANDS'),
        santorini: text.includes('SANTORINI'),
        closingLine: text.includes('THANK YOU KAIRU KI MAALKIN (HAHA).'),
        thankYou: text.includes('THANK YOU, KAIRU KI MAALKIN.'),
        always: text.includes('Always rooting for you.'),
      };
    })()`
  );
  console.log('landmarks:', JSON.stringify(landmarks, null, 2));

  // Seek to the very end and verify the finished state, then replay.
  await evaluate(
    ws,
    `(() => {
      const track = document.querySelector('.audio-player__track');
      if (!track) return false;
      const r = track.getBoundingClientRect();
      track.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + r.width * 0.998, clientY: r.top + r.height / 2 }));
      return true;
    })()`
  );
  await sleep(300);
  await evaluate(ws, 'document.querySelector(".audio-primary")?.click()');
  await sleep(3200);
  console.log(
    'ended:',
    JSON.stringify(
      await evaluate(
        ws,
        `(() => {
          const a = document.querySelector('#narration-audio');
          return {
            status: document.querySelector('.audio-player__label')?.innerText,
            progressText: document.querySelector('.audio-player__progress-text')?.innerText,
            audioEnded: a?.ended,
            currentTime: a ? Math.round(a.currentTime * 100) / 100 : null,
            duration: a?.duration,
            allWordsSpoken: document.querySelectorAll('.letter-word.is-spoken').length === document.querySelectorAll('.letter-word').length,
            activeWords: document.querySelectorAll('.letter-word.is-current').length,
            musicButton: document.querySelector('.audio-player__actions .icon-button:nth-child(2)')?.getAttribute('aria-label')
          };
        })()`
      )
    )
  );
  await screenshot(ws, '06-ended.png');

  await evaluate(ws, 'document.querySelector(".read-again")?.click()');
  await sleep(2600);
  console.log(
    'replayed:',
    JSON.stringify(
      await evaluate(
        ws,
        `(() => {
          const a = document.querySelector('#narration-audio');
          return {
            status: document.querySelector('.audio-player__label')?.innerText,
            currentTime: a ? Math.round(a.currentTime * 100) / 100 : null,
            scrollY: Math.round(window.scrollY),
            currentOrdinal: Number(document.querySelector('.letter-word.is-current')?.dataset.wordOrdinal ?? -1),
            spokenWords: document.querySelectorAll('.letter-word.is-spoken').length,
            progressText: document.querySelector('.audio-player__progress-text')?.innerText
          };
        })()`
      )
    )
  );

  // Mobile layout checks.
  await send(ws, 'Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true,
  });
  await evaluate(ws, 'window.scrollTo(0, 0)');
  await sleep(700);
  console.log(
    'mobile:',
    JSON.stringify(
      await evaluate(
        ws,
        `({
          width: document.documentElement.scrollWidth,
          viewport: window.innerWidth,
          playerWidth: document.querySelector('.audio-player')?.getBoundingClientRect().width,
          playerLeft: document.querySelector('.audio-player')?.getBoundingClientRect().left,
          playerRight: document.querySelector('.audio-player')?.getBoundingClientRect().right
        })`
      )
    )
  );
  await screenshot(ws, '07-mobile-letter.png');

  await evaluate(ws, 'document.querySelector(".audio-player__mobile-expand")?.click()');
  await sleep(500);
  await screenshot(ws, '08-mobile-settings.png');
  await evaluate(ws, `document.querySelector('.audio-settings').scrollTop = 9999`);
  await sleep(400);
  console.log(
    'mobile-settings-actions:',
    JSON.stringify(
      await evaluate(
        ws,
        `(() => {
          const panel = document.querySelector('.audio-settings');
          const buttons = [...panel.querySelectorAll('.audio-text-button')].map((button) => button.innerText.trim());
          const last = panel.querySelector('.audio-settings__foot')?.getBoundingClientRect();
          return {
            buttons,
            scrollTop: Math.round(panel.scrollTop),
            scrollHeight: panel.scrollHeight,
            clientHeight: panel.clientHeight,
            footBottom: last ? Math.round(last.bottom) : null,
            viewport: window.innerHeight
          };
        })()`
      )
    )
  );
  await screenshot(ws, '09-mobile-settings-bottom.png');

  // Small-phone and wide-desktop overflow checks.
  await send(ws, 'Emulation.setDeviceMetricsOverride', {
    width: 360,
    height: 780,
    deviceScaleFactor: 2,
    mobile: true,
  });
  await evaluate(ws, 'window.scrollTo(0, 0)');
  await sleep(600);
  console.log(
    'mobile-360:',
    JSON.stringify(
      await evaluate(
        ws,
        `({
          width: document.documentElement.scrollWidth,
          viewport: window.innerWidth,
          playerWidth: Math.round(document.querySelector('.audio-player')?.getBoundingClientRect().width || 0),
          playerLeft: Math.round(document.querySelector('.audio-player')?.getBoundingClientRect().left || 0),
          playerRight: Math.round(document.querySelector('.audio-player')?.getBoundingClientRect().right || 0)
        })`
      )
    )
  );
  await screenshot(ws, '10-mobile-360.png');

  await send(ws, 'Emulation.setDeviceMetricsOverride', {
    width: 1920,
    height: 1080,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await evaluate(ws, 'window.scrollTo(0, 0)');
  await sleep(600);
  console.log(
    'desktop-1920:',
    JSON.stringify(
      await evaluate(
        ws,
        `({
          width: document.documentElement.scrollWidth,
          viewport: window.innerWidth,
          playerWidth: Math.round(document.querySelector('.audio-player')?.getBoundingClientRect().width || 0),
          playerLeft: Math.round(document.querySelector('.audio-player')?.getBoundingClientRect().left || 0),
          playerRight: Math.round(document.querySelector('.audio-player')?.getBoundingClientRect().right || 0)
        })`
      )
    )
  );
  await screenshot(ws, '11-desktop-1920.png');

  console.log('errors:', JSON.stringify(errors, null, 2));
  console.log('warnings:', JSON.stringify(warnings.slice(0, 12), null, 2));

  ws.close();
  chrome.kill();
}

main()
  .catch((error) => {
    console.error(error);
    chrome.kill();
    process.exitCode = 1;
  })
  .finally(() => {
    setTimeout(() => process.exit(), 500);
  });
