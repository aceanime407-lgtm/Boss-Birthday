/* ==========================================================================
   Birthday Experience — Ashna & Pipo G
   Central state controller + synthesized interface sounds (Web Audio API).
   ========================================================================== */

(() => {
  'use strict';

  /* ---------------- Content (mirrors experience.json) ---------------- */
  /* If experience.json can be fetched (served over http/https), it will
     override this fallback so all content can be edited in one place. */
  let CONTENT = {
    finalMessage:
      "Happiest Birthday Ashna🥳🎂❤️\n\nFinally madam g ka special day aya❤️ I hope aaj ka din apke liye bohat saari happiness 😊 laughter 😆 whi churail wali aur cute 🥰 si memories lekar aaye 🐥🎀 Keep shining boss and always stay the same crazy person you are✨\n\nDil to ker rha tha b Thora roast kr doon👉🏻👈🏻but kia kron aj control kerna pry ga😭\n\nBut jokes apart, you're genuinely a wonderful person and you deserve all the happiness in the world❤️💐🌺🌹🪷🌺💐💐🪷🌺💐🪷💐💐\n\nMay Allah bless you with endless happiness 💖good health 🌷🌷 khr good health waly Kam nai han ap k 🥲 oh sorry Bhool gya may continue kerta🙆🏻‍♂️\nKha thy oh han may bachi ko Dua dey rha tha😼 Allah pak boss ko success deyn life may💕🌼k mujhy PS5 dila sko or mujhy bech k cheez leny wali nobet end ho jye😭 Allah apki har jaiz dua qabool kare🌷sari likh deta phr ap ka nai pta lgta ap ko gay mafia Pasand aa jaty🙀apke liye har mushkil aasaan kare💖🌺💐🌺💖apko buri nazar aur har pareshani se mehfooz rakhe🥺aur apki zindagi ko hamesha khushiyon aur barkaton se bhar de\nAmeen! 🤲🏻❤️\n\nOnce again, Happy Birthday Madam Boss! 😂👑\nEnjoy your day! 🎀🎉",
    bird: {
      intro: [
        "I am Chippo",
        "I heard you miss me so much so i come to say happy birthday",
        "I have a message for you from Pipo G. Do you want to know?"
      ],
      no1: ["Did you say no?", "I think you did it mistakenly. Be a good girl and click yes now."],
      no2: ["You are doing it on purpose.", "Tap yes, otherwise I'll not eat."],
      no3: ["So you want me to not eat, han?"],
      no4: ["Now I'll eat Champa if you dont press yes\u{1F608}"]
    }
  };

  fetch('experience.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (!data) return;
      const gift = data.sections && data.sections.find((s) => s.id === 'gift');
      const chat = data.sections && data.sections.find((s) => s.id === 'bird-conversation');
      if (gift && gift.content && gift.content.message && gift.content.message !== 'PLACEHOLDER_MESSAGE') {
        CONTENT.finalMessage = gift.content.message;
      }
      if (chat && chat.lines) {
        CONTENT.bird = chat.lines;
      }
      renderFinalMessage();
    })
    .catch(() => {
      /* Local file:// preview can't fetch JSON — the embedded fallback above is used. */
    });

  /* ---------------------------- Sound engine --------------------------- */

  const Sound = (() => {
    let ctx = null;
    let muted = false;

    function getCtx() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      }
      return ctx;
    }

    function ensureRunning() {
      const c = getCtx();
      if (c && c.state === 'suspended') c.resume();
      return c;
    }

    function tone({ freq = 440, duration = 0.15, type = 'sine', gain = 0.08, delay = 0, glideTo = null }) {
      if (muted) return;
      const c = ensureRunning();
      if (!c) return;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, c.currentTime + delay);
      if (glideTo) {
        osc.frequency.exponentialRampToValueAtTime(glideTo, c.currentTime + delay + duration);
      }
      g.gain.setValueAtTime(0.0001, c.currentTime + delay);
      g.gain.exponentialRampToValueAtTime(gain, c.currentTime + delay + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + delay + duration);
      osc.connect(g).connect(c.destination);
      osc.start(c.currentTime + delay);
      osc.stop(c.currentTime + delay + duration + 0.02);
    }

    return {
      pop() {
        tone({ freq: 520, duration: 0.09, type: 'sine', gain: 0.07 });
      },
      tap() {
        tone({ freq: 700, duration: 0.06, type: 'triangle', gain: 0.05 });
      },
      whoosh() {
        tone({ freq: 300, duration: 0.28, type: 'sine', gain: 0.05, glideTo: 700 });
      },
      success() {
        tone({ freq: 523.25, duration: 0.14, type: 'sine', gain: 0.08 });
        tone({ freq: 659.25, duration: 0.16, type: 'sine', gain: 0.08, delay: 0.12 });
        tone({ freq: 783.99, duration: 0.22, type: 'sine', gain: 0.08, delay: 0.24 });
      },
      error() {
        tone({ freq: 220, duration: 0.16, type: 'sawtooth', gain: 0.05 });
        tone({ freq: 180, duration: 0.2, type: 'sawtooth', gain: 0.05, delay: 0.14 });
      },
      chirp() {
        tone({ freq: 1400, duration: 0.06, type: 'sine', gain: 0.05, glideTo: 2000 });
        tone({ freq: 1600, duration: 0.05, type: 'sine', gain: 0.045, delay: 0.09, glideTo: 1900 });
        tone({ freq: 1500, duration: 0.05, type: 'sine', gain: 0.04, delay: 0.17, glideTo: 2100 });
      },
      unwrap() {
        tone({ freq: 300, duration: 0.3, type: 'triangle', gain: 0.05, glideTo: 900 });
        tone({ freq: 900, duration: 0.35, type: 'sine', gain: 0.06, delay: 0.28 });
      },
      setMuted(v) {
        muted = v;
      },
      isMuted() {
        return muted;
      },
      unlock() {
        ensureRunning();
      },
      context() {
        return getCtx();
      }
    };
  })();

  /* ------------------------- Background music --------------------------- */
  /* One shared <audio id="bgMusic"> element. Starts after the first user
     gesture (autoplay policy), loops, is never restarted on screen changes,
     sits at 20% and fades up to 60% once when the final screen appears. */

  const Music = (() => {
    const el = document.getElementById('bgMusic');
    const BASE_VOLUME = 0.2;
    const FINAL_VOLUME = 0.6;
    const FINAL_FADE_MS = 3000;

    let level = BASE_VOLUME;
    let finalReached = false;
    let fadeFrame = null;
    let gainNode = null;
    let muted = false;

    if (!el) {
      return { enterFinal() {}, reset() {}, setMuted() {} };
    }

    /* iOS Safari ignores HTMLMediaElement.volume (always reads 1). Detect that
       and route the same element through a GainNode instead. */
    function volumeIsSettable() {
      try {
        const prev = el.volume;
        el.volume = 0.5;
        const ok = Math.abs(el.volume - 0.5) < 0.001;
        el.volume = prev;
        return ok;
      } catch (err) {
        return false;
      }
    }
    const useGain = !volumeIsSettable();

    function applyLevel(v) {
      level = Math.min(1, Math.max(0, v));
      if (gainNode) {
        gainNode.gain.value = level;
      } else {
        el.volume = level;
      }
    }

    function setupGainIfNeeded() {
      if (!useGain || gainNode) return;
      const ctx = Sound.context();
      if (!ctx) return;
      try {
        const src = ctx.createMediaElementSource(el);
        gainNode = ctx.createGain();
        gainNode.gain.value = level;
        src.connect(gainNode).connect(ctx.destination);
      } catch (err) {
        /* If routing fails, the element still plays at its native volume. */
      }
    }

    function fadeTo(target, ms) {
      if (fadeFrame) cancelAnimationFrame(fadeFrame);
      const from = level;
      const t0 = performance.now();
      function tick(now) {
        const k = Math.min(1, (now - t0) / ms);
        const eased = k * k * (3 - 2 * k); /* smoothstep */
        applyLevel(from + (target - from) * eased);
        fadeFrame = k < 1 ? requestAnimationFrame(tick) : null;
      }
      fadeFrame = requestAnimationFrame(tick);
    }

    function tryStart() {
      if (!el.paused) return;
      setupGainIfNeeded();
      const p = el.play();
      if (p && typeof p.catch === 'function') p.catch(() => { /* retried on next gesture */ });
    }

    applyLevel(BASE_VOLUME);

    const unlockEvents = ['pointerup', 'touchend', 'click', 'keydown'];
    function onGesture() {
      tryStart();
    }
    unlockEvents.forEach((evt) => document.addEventListener(evt, onGesture, { passive: true }));
    el.addEventListener('playing', () => {
      unlockEvents.forEach((evt) => document.removeEventListener(evt, onGesture));
    });

    return {
      /* Fade up once when the final interface appears. */
      enterFinal() {
        if (finalReached) return;
        finalReached = true;
        fadeTo(FINAL_VOLUME, FINAL_FADE_MS);
      },
      /* Restart flow: same track keeps playing, volume eases back to 20%. */
      reset() {
        if (!finalReached) return;
        finalReached = false;
        fadeTo(BASE_VOLUME, 1200);
      },
      setMuted(v) {
        muted = v;
        el.muted = muted;
      }
    };
  })();

  /* ---------------------------- Navigation ------------------------------ */

  const screens = Array.from(document.querySelectorAll('.screen'));

  function goTo(sectionId) {
    const target = document.getElementById(`screen-${sectionId}`);
    if (!target) return;
    screens.forEach((s) => s.classList.remove('active'));
    target.classList.add('active');
    Sound.whoosh();
    if (sectionId === 'final') Music.enterFinal();
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }

  /* Unlock audio + start any section-specific behavior on first interaction */
  document.addEventListener(
    'pointerdown',
    () => {
      Sound.unlock();
    },
    { once: true }
  );

  /* ---------------------------- Mute toggle ------------------------------ */

  const muteBtn = document.getElementById('muteToggle');
  const muteIcon = muteBtn.querySelector('.mute-icon');
  muteBtn.addEventListener('click', () => {
    const next = !Sound.isMuted();
    Sound.setMuted(next);
    Music.setMuted(next);
    muteBtn.setAttribute('aria-pressed', String(next));
    muteIcon.textContent = next ? '🔇' : '🔊';
  });

  /* ============================ Section 1: Welcome ======================= */

  const btnWelcome = document.getElementById('btnWelcome');
  let welcomeLocked = false;
  btnWelcome.addEventListener('click', () => {
    if (welcomeLocked) return;
    welcomeLocked = true;
    Sound.pop();
    goTo('bear');
  });

  /* ============================ Section 2: Bear =========================== */

  const bearHotspot = document.getElementById('bearHotspot');
  const bearSignLabel = document.getElementById('bearSignLabel');
  const bearCaption = document.getElementById('bearCaption');
  const bearHint = document.getElementById('bearHint');

  let bearTapCount = 0;
  let bearReadyToProceed = false;
  let bearBusy = false;

  function resetBearScreen() {
    bearTapCount = 0;
    bearReadyToProceed = false;
    bearBusy = false;
    bearCaption.textContent = '';
    bearSignLabel.textContent = 'Pet Me';
    bearHint.textContent = 'tap my head 2–3 times';
    bearHotspot.disabled = false;
  }

  bearHotspot.addEventListener('click', () => {
    if (bearBusy) return;

    if (bearReadyToProceed) {
      Sound.success();
      goTo('pin');
      return;
    }

    bearTapCount += 1;
    Sound.tap();

    if (bearTapCount >= 2) {
      bearBusy = true;
      bearHotspot.disabled = true;
      bearSignLabel.textContent = '🩷';
      bearHint.textContent = '';
      setTimeout(() => {
        bearCaption.textContent = 'Now you can pass, tap on my head to move to the next path.';
        bearReadyToProceed = true;
        bearBusy = false;
        bearHotspot.disabled = false;
        Sound.pop();
      }, 2000);
    }
  });

  /* ============================ Section 3: PIN ============================ */

  const CORRECT_PIN = '041208';
  const pinDotsWrap = document.getElementById('pinDots');
  const pinError = document.getElementById('pinError');
  const keypad = document.getElementById('keypad');
  let pinEntered = '';
  let pinBusy = false;

  function buildPinDots() {
    pinDotsWrap.innerHTML = '';
    for (let i = 0; i < CORRECT_PIN.length; i += 1) {
      const dot = document.createElement('span');
      dot.className = 'dot';
      pinDotsWrap.appendChild(dot);
    }
  }
  buildPinDots();

  function renderPinDots() {
    const dots = pinDotsWrap.querySelectorAll('.dot');
    dots.forEach((dot, i) => {
      dot.classList.toggle('filled', i < pinEntered.length);
    });
  }

  function resetPinScreen() {
    pinEntered = '';
    pinBusy = false;
    pinError.textContent = '';
    renderPinDots();
  }

  keypad.addEventListener('click', (e) => {
    const btn = e.target.closest('.key');
    if (!btn || pinBusy) return;
    const key = btn.dataset.key;
    if (key === 'none') return;

    if (key === 'del') {
      pinEntered = pinEntered.slice(0, -1);
      Sound.tap();
      renderPinDots();
      return;
    }

    if (pinEntered.length >= CORRECT_PIN.length) return;

    pinEntered += key;
    Sound.tap();
    renderPinDots();

    if (pinEntered.length === CORRECT_PIN.length) {
      pinBusy = true;
      if (pinEntered === CORRECT_PIN) {
        Sound.success();
        pinError.textContent = '';
        setTimeout(() => {
          goTo('bird-intro');
        }, 500);
      } else {
        Sound.error();
        pinError.textContent = 'That\u2019s not quite right — try again';
        setTimeout(() => {
          pinEntered = '';
          renderPinDots();
          pinBusy = false;
        }, 700);
      }
    }
  });

  /* Keyboard support for PIN entry */
  document.getElementById('screen-pin').addEventListener('keydown', (e) => {
    if (!document.getElementById('screen-pin').classList.contains('active')) return;
    if (pinBusy) return;
    if (/^[0-9]$/.test(e.key)) {
      keypad.querySelector(`[data-key="${e.key}"]`)?.click();
    } else if (e.key === 'Backspace') {
      keypad.querySelector('[data-key="del"]')?.click();
    }
  });

  /* ============================ Section 4: Bird intro ====================== */

  const birdIntroTap = document.getElementById('birdIntroTap');
  let birdIntroLocked = false;
  let birdIntroChirped = false;

  function onBirdIntroShown() {
    if (birdIntroChirped) return;
    birdIntroChirped = true;
    setTimeout(() => Sound.chirp(), 300);
  }

  birdIntroTap.addEventListener('click', () => {
    if (birdIntroLocked) return;
    birdIntroLocked = true;
    Sound.pop();
    goTo('bird-chat');
    startBirdConversation();
  });

  /* ============================ Section 5: Bird conversation =============== */

  const birdChatScreen = document.getElementById('screen-bird-chat');
  const birdBubble = document.getElementById('birdBubble');
  const birdChoices = document.getElementById('birdChoices');
  const btnYes = document.getElementById('btnYes');
  const btnNo = document.getElementById('btnNo');

  const birdImages = {
    calm: 'assets/images/bird-chippo.jpeg',
    question: 'assets/images/bird-question.jpeg',
    angry: 'assets/images/bird-angry.jpg'
  };

  let noCount = 0;
  let chatBusy = false;

  function setBirdBackground(key) {
    birdChatScreen.style.backgroundImage = `url('${birdImages[key]}')`;
  }

  /* Fifth phase only: each line fades in gently and stays long enough to read
     (about 65 ms per character, minimum 2.4 s, plus the fade). */
  const BIRD_FADE_MS = 900;
  function birdReadTime(text) {
    return BIRD_FADE_MS + Math.max(2400, text.length * 65);
  }

  function showLines(lines, { showChoicesAfter = false } = {}) {
    chatBusy = true;
    birdChoices.hidden = true;
    let i = 0;

    function step() {
      const line = lines[i];
      birdBubble.textContent = line;
      birdBubble.classList.remove('bubble-fade');
      void birdBubble.offsetWidth; /* restart the fade for every line */
      birdBubble.classList.add('bubble-fade');
      Sound.pop();
      i += 1;
      if (i < lines.length) {
        setTimeout(step, birdReadTime(line));
      } else if (showChoicesAfter) {
        setTimeout(() => {
          birdChoices.hidden = false;
          chatBusy = false;
        }, 1400);
      } else {
        chatBusy = false;
      }
    }
    step();
  }

  function startBirdConversation() {
    noCount = 0;
    setBirdBackground('calm');
    birdChoices.hidden = true;
    showLines(CONTENT.bird.intro, { showChoicesAfter: true });
  }

  btnYes.addEventListener('click', () => {
    if (chatBusy) return;
    Sound.success();
    goTo('gift');
  });

  btnNo.addEventListener('click', () => {
    if (chatBusy) return;
    noCount += 1;
    Sound.error();

    if (noCount === 1) {
      setBirdBackground('question');
      showLines(CONTENT.bird.no1, { showChoicesAfter: true });
    } else if (noCount === 2) {
      setBirdBackground('angry');
      showLines(CONTENT.bird.no2, { showChoicesAfter: true });
    } else if (noCount === 3) {
      setBirdBackground('angry');
      showLines(CONTENT.bird.no3, { showChoicesAfter: true });
    } else if (noCount === 4) {
      /* Bird warns it will "eat Champa" but still gives one last chance */
      setBirdBackground('angry');
      showLines(CONTENT.bird.no4, { showChoicesAfter: true });
    } else {
      /* A 5th NO ends the journey */
      setBirdBackground('angry');
      birdChoices.hidden = true;
      chatBusy = true;
      endJourneyEarly();
    }
  });

  /* ============================ Section 6: Gift ============================ */

  const giftScreen = document.getElementById('screen-gift');
  const giftHotspot = document.getElementById('giftHotspot');
  let giftOpened = false;

  giftHotspot.addEventListener('click', () => {
    if (giftOpened) return;
    giftOpened = true;
    Sound.unwrap();
    giftScreen.style.backgroundImage = "url('assets/images/final-card.jpeg')";
    setTimeout(() => {
      goTo('final');
    }, 550);
  });

  /* ---------------------------- Final message ---------------------------- */

  const finalMessageText = document.getElementById('finalMessageText');

  function renderFinalMessage() {
    finalMessageText.textContent = CONTENT.finalMessage;
  }
  renderFinalMessage();

  /* ---------------------------- Restart flow ------------------------------ */

  const endedOverlay = document.getElementById('endedOverlay');

  function resetEverything() {
    welcomeLocked = false;
    resetBearScreen();
    resetPinScreen();
    birdIntroLocked = false;
    birdIntroChirped = false;
    giftOpened = false;
    noCount = 0;
    birdBubble.textContent = '';
    birdChoices.hidden = true;
    giftScreen.style.backgroundImage = "url('assets/images/gift-box.jpeg')";
    endedOverlay.classList.add('hidden');
    Music.reset();
    goTo('welcome');
  }

  function endJourneyEarly() {
    endedOverlay.classList.remove('hidden');
  }

  document.getElementById('btnRestart').addEventListener('click', resetEverything);
  document.getElementById('btnRestartFromEnd').addEventListener('click', resetEverything);

  /* ---------------------------- Bird intro visibility hook ---------------- */

  const introObserver = new MutationObserver(() => {
    if (document.getElementById('screen-bird-intro').classList.contains('active')) {
      onBirdIntroShown();
    }
  });
  introObserver.observe(document.getElementById('screen-bird-intro'), {
    attributes: true,
    attributeFilter: ['class']
  });

  /* ---------------------------- Init -------------------------------------- */

  resetBearScreen();
  resetPinScreen();
  goTo('welcome');
})();
