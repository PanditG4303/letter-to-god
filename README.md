# A Little Letter — for Kairu Ki Maalkin 💌

A private, scrapbook-style letter built with React + Vite. It opens from an envelope, plays the supplied recording with word-by-word highlighting, runs an original ambient soundtrack, and keeps the four photographs and one short video in one editable config.

The letter itself is preserved in full inside [`src/data/letter.js`](src/data/letter.js) — 38 visual moments, 152 paragraphs, nothing shortened or translated.

---

## Run it locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually **http://localhost:5173**).

Production build:

```bash
npm run build
npm run preview
```

The build output lives in `dist/`.

> Node 18+ is recommended. On Windows, use PowerShell or Command Prompt from this folder.

---

## The password

**Default password: `18092024`**

- The site asks for it when you press **OPEN YOUR LETTER**.
- A successful unlock lasts for the current browser tab (`sessionStorage`), so a refresh does not ask again.
- The password is checked in the browser against a SHA-256 hash. This is a friendly front door, **not real security** — see [Privacy, honestly](#privacy-honestly).

### Change the password

```bash
npm run hash-password -- "your new password"
```

Copy the printed hash into a `.env` file in the project root:

```env
VITE_LETTER_PASSWORD_HASH=the_hash_printed_above
VITE_PASSWORD_HINT=a clue that only she would understand
```

Then rebuild (`npm run build`). A `.env.example` file is included.

> The hash is still shipped to the browser. Anyone who can read the JavaScript bundle can read the hash and the site content. For real privacy, put the deployed site behind hosting-level protection.

---

## Replace the photographs and video

Every media file lives in **`public/assets/images/`** with these exact names:

| File | Where it appears |
| --- | --- |
| `cover-photo.jpg` | Opening spread |
| `french-class.jpg` | The first-sight / French class page |
| `memory-one.mp4` | The journey memory (portrait clip) |
| `memory-two.jpg` | The better-man page |
| `final-photo.jpg` | The last page |

Keep the filenames or update the paths in one place: `src/data/photos.js`. Photos default to a 4:5 frame and are cropped with `object-fit: cover`; add an `aspect` value in the config for a different crop (the group photo uses `4 / 3`, the video uses `9 / 16`).

The video is muted, loops only while it is in view, pauses for visitors who prefer reduced motion, and has its own pause/play button. `memory-one-poster.jpg` is the still shown while the clip loads; replace it if you swap the video.

The included files are the supplied personal photos and clip, not generated placeholders. If you swap them, use the same filenames (JPG/PNG/WebP for photos, MP4/WebM for a video).

To edit captions, alt text, tilt, aspect, or tape colour, open:

```
src/data/photos.js
```

If a file is missing or fails to load, the page shows a designed fallback instead of a broken image or an empty video frame.

---

## Editing the letter

All letter content lives in `src/data/letter.js`:

- `envelope` — recipient lines, warning sticker, and opening button label.
- `letterMeta` — the closing thank-you, “Always rooting for you.”, and signature.
- `letterMoments` — every paragraph, in order, grouped into visual moments.

A paragraph looks like this:

```js
p(
  'unique-id',
  'The exact words of the paragraph.',
  'body',          // visual style
  'soft',          // pacing mood
  { accentPhrases: ['a phrase to highlight'] }
);
```

Styles available: `body`, `display`, `annotation`, `hand`, `hand-big`, `whisper`, `check`, `sticky-yellow`, `sticky-pink`, `sticky-lavender`, `gift-tag`, `date`, `statement-strong`, `sticker-giant`, `stamp-yellow`, `stamp-pink`, `note-lavender`, `note-route`, `pull-quote`, `compare-bad`, `compare-good`, `stat-good`, `lesson`, `poster`, `thank-line`, `declaration`, `route-to-time`, `time-word`, `postcard-line`, `underwater`, `final-sign`.

The narration recording is separate from the text. Editing the letter does **not** regenerate the voice; if you change the words, the recorded audio and its timings will drift. Replace or re-record the MP3 and regenerate `src/data/narrationTimings.json` when the content changes.

> Keep the JS string quoting valid. Apostrophes inside single-quoted strings need escaping (`\'`) or use double quotes. Emojis and uppercase emphasis are preserved exactly.

---

## Narration & music

### Narration

- Plays the supplied recording: [`public/assets/audio/narration.mp3`](public/assets/audio/narration.mp3) — a nine-minute voice note, not browser speech.
- Starts automatically shortly after the envelope opens. Nothing plays before the visitor interacts; the recording is primed silently during the opening tap so autoplay is allowed.
- Default speed is **0.90×** (range 0.75×–1.25×), with pitch preserved.
- The player can pause, resume, restart, seek, change speed, and set narration volume. There is no voice picker, because the voice is the recording.
- Hinglish is read as recorded, never translated.
- Word highlighting is timed to the recording using `src/data/narrationTimings.json` (1,632 word timings aligned to the letter). The player follows the actual audio time, so pause, seek, and speed changes stay in step.
- The timings come from a speech-to-text pass on this recording. Recognized words keep their timestamps; stretches Whisper wrote in another script (common for Hinglish) are mapped through the timestamps of the tokens spoken between anchors, with pacing as a last resort. Expect close sync rather than frame-perfect karaoke in those spots.
- If the timing file is missing or does not match the word count, the site falls back to a paced estimate and labels it as “estimated pacing” in the player.
- On iPhone/iPad, some browsers still block automatic playback. If narration does not begin, press play once.

#### Replacing the narration

1. Put the new recording at `public/assets/audio/narration.mp3` (or change `NARRATION_AUDIO_SRC` in `src/hooks/useNarration.js`).
2. The word highlighting will only stay accurate if the recording reads the same words. Regenerate `src/data/narrationTimings.json` from the new audio, or leave its `words` array empty to use the estimated fallback.
3. The player reads the duration from the file at runtime, so no duration edit is required unless you also want to update the static fallback (currently 540.029 s).

The timing file is intentionally simple: `{ "duration": 540.029, "words": [[start, end], …] }`, one `[start, end]` pair per rendered word in letter order. It was aligned from a speech-to-text pass on this recording. If you replace the audio, any forced aligner that emits word-level timestamps can produce a new file, as long as the number of pairs matches the letter's word count.

The recording is a regular public file, so it can be downloaded like the photos and video. Treat it as part of the letter, not as protected media.

### Music

- An original ambient loop synthesized live with the Web Audio API — warm pads, soft piano notes, and occasional bells. No audio files or borrowed melodies.
- Default volume is **7%**, with a 0–20% range, a gentle fade-in, and a low-pass filter over the whole bus.
- Starts only when the envelope is opened (a real user gesture), then fades in.
- Pausing narration fades the music down while paused, if **Pause music with narration** is on. The preference can be switched off.
- The soundtrack becomes slightly fuller near the finale and fades out when narration finishes.
- Browsers block audio until a tap or click. If the audio engine was asleep, the music button retries it.

---

## Privacy, honestly

This project includes several *casual* privacy measures:

- Password gate with a hashed password.
- Optional `?key=…` access token and optional expiry (see `.env.example`).
- `noindex`, `nofollow`, `noarchive`, `nosnippet`, `noimageindex` meta tags.
- `public/robots.txt` blocking crawlers.
- Right-click, image dragging, and casual copy shortcuts disabled.
- No share buttons and no analytics.
- Photos and the video are regular public files, not embedded in the JavaScript bundle.

None of that is real access control. A frontend-only password gate can be bypassed by anyone who inspects the bundle, and screenshots/recordings cannot be prevented. **Do not rely on this for sensitive content.** Even `noindex` does not stop a determined person from linking to the site.

For genuine privacy, deploy behind one of these:

- **Vercel Password Protection** (Project → Settings → Deployment Protection).
- **Netlify password protection** or Netlify Identity gate.
- **Cloudflare Access** in front of the site.
- A private server with HTTP Basic Auth or your own authentication proxy.
- Host it only on a private network / send it as a password-protected ZIP for local use.

Also remember:

- `.env` values are compiled into the static bundle. Never put API secrets in `VITE_*` variables.
- If you use the optional token, treat the link as a secret and set an expiry. It is convenience, not cryptography.
- `dist/` is public once deployed. Do not deploy the folder to a search-indexed URL without hosting-level protection.

---

## Optional access token

In `.env`:

```env
VITE_LETTER_ACCESS_TOKEN=some-long-random-string
VITE_LETTER_TOKEN_EXPIRES_AT=2026-12-31T23:59:59+05:30
```

Then a link like:

```
https://your-private-site.example/?key=some-long-random-string
```

unlocks the letter and removes the key from the address bar. An expired or missing token falls back to the password screen. Set an expiry or leave it blank for no expiry.

Generate a token with something like `openssl rand -hex 24` or PowerShell:

```powershell
-join ((1..48) | ForEach-Object { '{0:x}' -f (Get-Random -Max 16) })
```

Again: this is a convenience bypass, not a security boundary.

---

## Project structure

```
public/
  assets/audio/         narration.mp3 (the supplied recording)
  assets/images/        four photos + one portrait clip (replaceable)
  robots.txt
scripts/
  hash-password.mjs     password hash generator
  verify.cjs            headless Chrome end-to-end checks
src/
  App.jsx               envelope → letter sequence, access gate, audio coordination
  components/
    AccessSheet.jsx     password dialog
    AudioPlayer.jsx     compact player + expanded controls
    Doodles.jsx         hand-drawn SVG illustrations
    Envelope.jsx        opening envelope scene
    Letter.jsx          all visual moments, closing, replay
    LetterText.jsx      words/sentences rendered from the shared model
    NarrationEffects.jsx DOM-based word/sentence highlighting + gentle auto-scroll
    ScrapbookPhoto.jsx  Polaroid frame, tape, video, loading and fallback states
    Sticker.jsx         washi tape and sticker placement
  config/access.js      hashing, session unlock, optional token/expiry
  context/NarrationContext.jsx
  data/letter.js        the full letter (152 paragraphs)
  data/narrationTimings.json  word timings aligned to narration.mp3
  data/photos.js        all media paths, captions and frame settings
  hooks/
    useBackgroundMusic.js  original Web Audio ambient loop
    useNarration.js        recording playback, priming, timed word sync, fallback
  lib/letterModel.js    shared word/sentence/narration model
  styles/
    global.css          tokens, base layout, accessibility
    scrapbook.css       envelope, letter layouts, photos, player, responsive
    animations.css      keyframes and reduced-motion overrides
```

---

## Accessibility & motion

- All controls have accessible names and visible focus rings; the password dialog traps focus, closes with Escape, and returns focus to the page.
- The player is keyboard operable, with a labelled progress/seek control.
- The letter remains fully readable if the recording cannot play; the player explains that only narration is missing.
- `prefers-reduced-motion` cuts decorative floating, auto-scrolling animation, and reveal transitions.
- Layout is single-column below ~760px with no horizontal overflow; the fixed player leaves bottom padding so it does not cover the last lines.
- Text selection and right-click are disabled to discourage casual copying. Keyboard focus and password fields remain usable.

---

## Troubleshooting

**No sound at all**  
Click/tap the page once. Browsers require a user gesture before audio. Then press the music button or play.

**Music plays but narration does not**  
Check that `public/assets/audio/narration.mp3` exists and is being served (open `/assets/audio/narration.mp3` directly). If the file is missing, rebuild and redeploy. The player shows an error message when the recording cannot load.

**Narration did not start after the envelope**  
The browser blocked automatic playback. Press the play button once; it will continue from the beginning.

**Highlighting looks estimated**  
`src/data/narrationTimings.json` is missing, empty, or its word count no longer matches the letter. Regenerate the timings, or expect the paced fallback. The player labels the state honestly.

**Fonts look wrong**  
The site bundles Latin subsets of Caveat, Fraunces, Kalam, Nunito, and Sacramento. Run `npm install` and rebuild; do not open `index.html` directly from the filesystem — use `npm run dev` or `npm run preview`.

**The letter is too quiet / too loud**  
Use the narration volume slider and the music volume slider separately. System volume also applies.

---

## Credits

- Letter, photographs, video, and personal content: yours.
- Narration: the supplied recording, read by Raj.
- Music: generated in the browser with the Web Audio API, written for this project.
- Illustrations, stickers, envelopes, and doodles: original SVG/CSS in this project.
- Fonts: [Fontsource](https://fontsource.org/) packages under their respective open-source licences (Caveat, Fraunces, Kalam, Nunito, Sacramento).
- Icons: [Lucide](https://lucide.dev/).

Made to be read slowly. 💌
