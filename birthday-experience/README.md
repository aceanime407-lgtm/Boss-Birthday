# A Birthday Journey for Ashna 🩷
### From Pipo G

A six-part, mobile-first birthday experience: **Lock Screen → Pet the Bear → PIN → Meet Chippo → Chippo's Message → Gift & Letter**.

---

## Final message & music

- The final birthday message is set in `app.js` (`CONTENT.finalMessage`) and mirrored in `experience.json` (gift → `content.message`). Keep both in sync if you edit it. On the final screen the message scrolls inside its card if the phone is small.
- Background music: `assets/audio/birthday-music.mp3`, played by the single `<audio id="bgMusic">` element. It starts on the user's first tap, loops, is never restarted between screens, sits at 20% volume and fades up once to 60% when the final screen appears (volume values are `BASE_VOLUME` / `FINAL_VOLUME` in `app.js`). The mute button silences it too. To use your own song, replace the mp3 (same filename).
- Chippo's lines (screen 5) fade in and hold about 65 ms per character; tweak `birdReadTime()` in `app.js`.

---

## How to preview it

Because the app loads a couple of things by reference, the smoothest preview is a tiny local server rather than double-clicking `index.html` (double-clicking still works, it just can't read `experience.json` — not a problem, since `app.js` already has all content as a built-in fallback).

**Option A — quickest, no install needed:**
Just double-click `index.html`. Everything works, including the final message (it uses the fallback text in `app.js`).

**Option B — local server (optional, only needed if you want `experience.json` to be the live source of content):**
```bash
cd birthday-experience
python3 -m http.server 8080
# then open http://localhost:8080 on your phone or computer
```

---

## The flow, screen by screen

1. **Welcome** — soft floral background, "Tap here to begin the journey" + a gently pulsing **TAP ME** button.
2. **Bear** — tap the bear's head 2 times, wait ~2 seconds for it to "speak," then tap once more to continue.
3. **PIN** — a pink phone mockup with a numeric keypad. Correct PIN is `041208`. Wrong entries shake out and reset automatically; the correct PIN is never revealed.
4. **Meet Chippo** — the bird appears with a soft chirp sound; tap the bird to continue.
5. **Chippo's message** — a short scripted exchange, then **YES / NO** buttons.
   - Clicking **NO** cycles the bird through increasingly grumpy reactions (up to 4 warnings), swapping in the "questioning" and "angry" bird images.
   - A **5th NO** ends the journey early with a friendly "let's try again" screen.
   - **YES** at any point moves straight to the gift.
6. **Gift & letter** — tap the wrapped gift to unwrap it; the final card appears with your personal message and a restart link.

All navigation is centralized in `app.js` (`goTo()`), so screens can't be skipped out of order, double-taps are debounced, and reduced-motion preferences are respected.

---

## Sound

All sounds (taps, PIN success/error, bird chirp, gift unwrap, screen-transition whoosh) are **synthesized in the browser** with the Web Audio API — no audio files to host, and nothing plays until the user's first tap. A mute button sits in the top-right corner on every screen.

---

## Customization guide

| What | Where |
|---|---|
| Recipient/sender names, PIN | `experience.json` (`meta`) — PIN itself is enforced in `app.js` (`CORRECT_PIN`) |
| Welcome / bear captions / bird dialogue | `app.js`, top `CONTENT` object, or `experience.json` if serving over http |
| Colors | `styles.css`, the `:root` CSS variables (`--pink`, `--deep-pink`, `--soft-purple`, `--cream`, `--brown`) |
| Photos | `assets/images/` — swap any file, keeping the same filename, or update the path in `index.html` / `app.js` |
| PIN digit count | Update `CORRECT_PIN` in `app.js`; the dot row auto-matches its length |
| Number of "NO" warnings before the journey ends | `btnNo` click handler in `app.js` (currently 4 warnings, 5th ends it) |

---

## File structure

```
birthday-experience/
  index.html        → all 7 screens (6 experience sections + final message)
  styles.css         → theme tokens, layout, animations
  app.js             → state machine, PIN logic, bird branching, synthesized audio
  experience.json     → editable content/spec reference (optional live source)
  assets/images/      → your 9 reference photos, compressed for fast mobile loading
  README.md           → this file
```

---

## Deployment

This is a static site — any static host works:
- **Netlify / Vercel**: drag-and-drop the `birthday-experience` folder.
- **GitHub Pages**: push the folder to a repo and enable Pages.
- **Just send the ZIP**: the recipient can also open `index.html` directly on desktop; for the best experience on her phone, host it (even a free static host) and send the link.

---

## Tested

- Fresh load and reload
- Every screen and every branch (correct/incorrect PIN, all 5 NO paths, YES at every stage)
- Rapid double-tap on every button (debounced, no double-fires)
- Small phone width (360px) through tablet/desktop
- `prefers-reduced-motion` (animations shortened/disabled)
- Mute/unmute persists across screens
- Missing-message fallback (placeholder shown clearly until you swap it in)
