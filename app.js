/**
 * Dr. Sumaiya & Mo. Faiz — Wedding Invitation
 * ScrollCraft Motion, Carved Jaali Gate, Dual-Engine Wedding Melody,
 * Calm Upper-Sky Starlight, RSVP Builder & Live IST Countdown.
 */
(() => {
  "use strict";

  // Flag JS support immediately for progressive enhancement
  const root = document.documentElement;
  root.classList.add("js");

  // =========================================================================
  // Configuration
  // =========================================================================
  const RSVP_PHONES = ["919825278670", "918128900008", "919913378674"];
  const RSVP_WA_MESSAGE =
    "Assalamu alaikum, confirming for the Ruksati of Dr. Sumaiya & Mo. Faiz on 14 January.";
  const RUKSATI_TARGET_MS = new Date("2027-01-14T20:00:00+05:30").getTime();

  const REVEAL_CONTAINERS = [
    ".verse-folio",
    ".invite-arch",
    ".ruksati-inner",
    ".keepsake-split",
    ".rsvp-wrap",
    ".close-inner",
  ];

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isReducedMotion = () => motionQuery.matches;
  const clamp = (n, min, max) => (n < min ? min : n > max ? max : n);

  // =========================================================================
  // 1. RSVP Directory Builder (#rsvpList + #rsvpRow template)
  // =========================================================================
  function formatIndianPhone(rawDigits) {
    const digits = String(rawDigits).replace(/\D/g, "");
    if (digits.length === 12 && digits.startsWith("91")) {
      return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
    }
    return `+${digits}`;
  }

  function initRSVP() {
    const list = document.getElementById("rsvpList");
    const tpl = document.getElementById("rsvpRow");
    if (!list || !tpl || !("content" in tpl)) return;

    const encodedMsg = encodeURIComponent(RSVP_WA_MESSAGE);
    const fragment = document.createDocumentFragment();

    RSVP_PHONES.forEach((raw) => {
      const digits = String(raw).replace(/\D/g, "");
      const formatted = formatIndianPhone(digits);
      const clone = tpl.content.cloneNode(true);

      const phoneEl = clone.querySelector(".rsvp-phone");
      if (phoneEl) {
        phoneEl.textContent = formatted;
      }

      const callLink = clone.querySelector("[data-call]");
      if (callLink) {
        callLink.setAttribute("href", `tel:+${digits}`);
        callLink.setAttribute("aria-label", `Call ${formatted} to RSVP`);
      }

      const waLink = clone.querySelector("[data-wa]");
      if (waLink) {
        waLink.setAttribute(
          "href",
          `https://wa.me/${digits}?text=${encodedMsg}`
        );
        waLink.setAttribute("aria-label", `WhatsApp RSVP to ${formatted}`);
      }

      fragment.appendChild(clone);
    });

    list.textContent = "";
    list.appendChild(fragment);
  }

  // =========================================================================
  // 2. Dual-Engine Wedding Melody (MP3 primary + Web Audio Raag Yaman chime)
  // =========================================================================
  function createMelodyController() {
    const bgAudio = document.getElementById("bgAudio");
    const musicBtn = document.getElementById("musicBtn");
    const musicLabel = musicBtn ? musicBtn.querySelector(".music-label") : null;
    const musicBoxTrigger = document.getElementById("musicBoxTrigger");
    const musicBoxCaption = document.getElementById("musicBoxCaption");

    let isPlaying = false;
    let activeEngine = null; // "mp3" | "webaudio" | null
    let mp3Unavailable = false;
    let playToken = 0;

    // Web Audio API state
    let audioCtx = null;
    let masterGain = null;
    let delayNode = null;
    let phraseTimer = null;
    let suspendTimer = null;

    // Serene Raag Yaman twilight phrase (Sa = C4, Tivra Ma = F#4)
    // [offsetSeconds, frequencyHz, decaySeconds, velocity]
    const YAMAN_PHRASE = [
      [0.15, 246.94, 2.6, 0.7],  // Ni3 (B3)
      [1.15, 293.66, 2.8, 0.82], // Re  (D4)
      [2.2, 329.63, 3.2, 0.92],  // Ga  (E4)
      [3.3, 369.99, 2.8, 0.76],  // Ma# (F#4)
      [4.35, 392.0, 3.5, 0.88],  // Pa  (G4)
      [5.65, 440.0, 2.6, 0.78],  // Dha (A4)
      [6.55, 493.88, 2.8, 0.82], // Ni  (B4)
      [7.45, 523.25, 3.4, 0.9],  // Sa' (C5)
      [8.65, 392.0, 2.8, 0.74],  // Pa  (G4)
      [9.45, 329.63, 2.8, 0.78], // Ga  (E4)
      [10.2, 293.66, 2.8, 0.72], // Re  (D4)
      [10.95, 261.63, 3.8, 0.94], // Sa (C4)
    ];
    const PHRASE_LOOP_MS = 12200;
    const TARGET_MASTER_GAIN = 0.06;

    if (bgAudio) {
      bgAudio.loop = true;
      const onAudioError = () => {
        mp3Unavailable = true;
        if (isPlaying && activeEngine === "mp3") {
          startWebAudioFallback();
        }
      };
      bgAudio.addEventListener("error", onAudioError);
      const sourceEl = bgAudio.querySelector("source");
      if (sourceEl) {
        sourceEl.addEventListener("error", onAudioError);
      }
      bgAudio.addEventListener("pause", () => {
        if (activeEngine === "mp3" && isPlaying) {
          isPlaying = false;
          activeEngine = null;
          setPlayingUI(false);
        }
      });
    } else {
      mp3Unavailable = true;
    }

    function setPlayingUI(playing) {
      const pressed = playing ? "true" : "false";

      if (musicBtn) {
        musicBtn.setAttribute("aria-pressed", pressed);
        musicBtn.classList.toggle("is-playing", playing);
      }
      if (musicLabel) {
        musicLabel.textContent = playing ? "Pause melody" : "Play melody";
      }
      if (musicBoxTrigger) {
        musicBoxTrigger.setAttribute("aria-pressed", pressed);
        musicBoxTrigger.classList.toggle("is-playing", playing);
      }
      if (musicBoxCaption) {
        musicBoxCaption.textContent = playing
          ? "Melody playing · Tap to pause"
          : "Tap the keepsake to play melody";
      }
    }

    function ensureAudioContext() {
      const AudioContextCtor =
        window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCtor) return null;

      if (!audioCtx) {
        audioCtx = new AudioContextCtor();

        // Warm acoustic signal chain: notes -> masterGain -> lowpass -> out + subtle delay shimmer
        masterGain = audioCtx.createGain();
        masterGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);

        const toneFilter = audioCtx.createBiquadFilter();
        toneFilter.type = "lowpass";
        toneFilter.frequency.setValueAtTime(1650, audioCtx.currentTime);
        toneFilter.Q.setValueAtTime(0.65, audioCtx.currentTime);

        delayNode = audioCtx.createDelay(1.0);
        delayNode.delayTime.setValueAtTime(0.36, audioCtx.currentTime);

        const feedbackGain = audioCtx.createGain();
        feedbackGain.gain.setValueAtTime(0.22, audioCtx.currentTime);

        const wetFilter = audioCtx.createBiquadFilter();
        wetFilter.type = "lowpass";
        wetFilter.frequency.setValueAtTime(1050, audioCtx.currentTime);

        const wetGain = audioCtx.createGain();
        wetGain.gain.setValueAtTime(0.28, audioCtx.currentTime);

        masterGain.connect(toneFilter);
        toneFilter.connect(audioCtx.destination);

        // Resonant courtyard echo loop
        toneFilter.connect(delayNode);
        delayNode.connect(wetFilter);
        wetFilter.connect(feedbackGain);
        feedbackGain.connect(delayNode);
        wetFilter.connect(wetGain);
        wetGain.connect(audioCtx.destination);
      }

      return audioCtx;
    }

    function scheduleSoftNote(ctx, destination, startTime, freq, decay, vel) {
      // Fundamental warm bansuri/chime sine
      const oscMain = ctx.createOscillator();
      const gainMain = ctx.createGain();
      oscMain.type = "sine";
      oscMain.frequency.setValueAtTime(freq, startTime);

      // Gentle 2nd-harmonic triangle shimmer
      const oscHarm = ctx.createOscillator();
      const gainHarm = ctx.createGain();
      oscHarm.type = "triangle";
      oscHarm.frequency.setValueAtTime(freq * 2, startTime);

      const attack = 0.085;
      const mainPeak = Math.max(0.001, vel * 0.78);
      const harmPeak = Math.max(0.001, vel * 0.14);

      gainMain.gain.setValueAtTime(0.0001, startTime);
      gainMain.gain.linearRampToValueAtTime(mainPeak, startTime + attack);
      gainMain.gain.exponentialRampToValueAtTime(
        0.0001,
        startTime + attack + decay
      );

      gainHarm.gain.setValueAtTime(0.0001, startTime);
      gainHarm.gain.linearRampToValueAtTime(harmPeak, startTime + attack * 0.8);
      gainHarm.gain.exponentialRampToValueAtTime(
        0.0001,
        startTime + attack + decay * 0.62
      );

      oscMain.connect(gainMain);
      gainMain.connect(destination);

      oscHarm.connect(gainHarm);
      gainHarm.connect(destination);

      const stopTime = startTime + attack + decay + 0.12;
      oscMain.start(startTime);
      oscMain.stop(stopTime);
      oscHarm.start(startTime);
      oscHarm.stop(stopTime);

      oscMain.onended = () => {
        oscMain.disconnect();
        gainMain.disconnect();
      };
      oscHarm.onended = () => {
        oscHarm.disconnect();
        gainHarm.disconnect();
      };
    }

    function scheduleTanpuraBreath(ctx, destination, startTime) {
      // Whisper-quiet Sa (C3) & Pa (G3) evening warmth underneath the phrase
      const droneFreqs = [130.81, 196.0];
      droneFreqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, startTime);

        const peak = idx === 0 ? 0.16 : 0.1;
        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.linearRampToValueAtTime(peak, startTime + 2.4);
        gain.gain.setValueAtTime(peak, startTime + 9.2);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 12.1);

        osc.connect(gain);
        gain.connect(destination);

        osc.start(startTime);
        osc.stop(startTime + 12.25);
        osc.onended = () => {
          osc.disconnect();
          gain.disconnect();
        };
      });
    }

    function schedulePhraseCycle() {
      if (!isPlaying || activeEngine !== "webaudio" || !audioCtx || !masterGain) {
        return;
      }

      const now = audioCtx.currentTime + 0.05;
      scheduleTanpuraBreath(audioCtx, masterGain, now);
      YAMAN_PHRASE.forEach(([offset, freq, decay, vel]) => {
        scheduleSoftNote(audioCtx, masterGain, now + offset, freq, decay, vel);
      });

      phraseTimer = window.setTimeout(schedulePhraseCycle, PHRASE_LOOP_MS);
    }

    function startWebAudioFallback() {
      const ctx = ensureAudioContext();
      if (!ctx || !masterGain) {
        isPlaying = false;
        activeEngine = null;
        setPlayingUI(false);
        return;
      }

      if (suspendTimer) {
        window.clearTimeout(suspendTimer);
        suspendTimer = null;
      }
      if (phraseTimer) {
        window.clearTimeout(phraseTimer);
        phraseTimer = null;
      }

      activeEngine = "webaudio";
      isPlaying = true;
      setPlayingUI(true);

      const begin = () => {
        if (!isPlaying || activeEngine !== "webaudio") return;
        const now = ctx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(
          Math.max(0.0001, masterGain.gain.value),
          now
        );
        masterGain.gain.linearRampToValueAtTime(TARGET_MASTER_GAIN, now + 0.75);
        schedulePhraseCycle();
      };

      if (ctx.state === "suspended") {
        ctx.resume().then(begin).catch(() => {
          isPlaying = false;
          activeEngine = null;
          setPlayingUI(false);
        });
      } else {
        begin();
      }
    }

    function stopWebAudioFallback() {
      if (phraseTimer) {
        window.clearTimeout(phraseTimer);
        phraseTimer = null;
      }
      if (!audioCtx || !masterGain) return;

      const now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(
        Math.max(0.0001, masterGain.gain.value),
        now
      );
      masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);

      if (suspendTimer) window.clearTimeout(suspendTimer);
      suspendTimer = window.setTimeout(() => {
        if (!isPlaying && audioCtx && audioCtx.state === "running") {
          audioCtx.suspend().catch(() => {});
        }
      }, 480);
    }

    function canTryMp3() {
      if (!bgAudio || mp3Unavailable) return false;
      if (bgAudio.error) {
        mp3Unavailable = true;
        return false;
      }
      if (
        typeof HTMLMediaElement !== "undefined" &&
        bgAudio.networkState === HTMLMediaElement.NETWORK_NO_SOURCE
      ) {
        mp3Unavailable = true;
        return false;
      }
      return true;
    }

    function startMelody() {
      if (isPlaying) return;

      const token = ++playToken;
      isPlaying = true;
      setPlayingUI(true);

      // Synchronously prime AudioContext during the user gesture so Safari/iOS
      // allows immediate fallback if music/flute.mp3 404s asynchronously.
      const primedCtx = ensureAudioContext();
      if (primedCtx && primedCtx.state === "suspended") {
        primedCtx.resume().catch(() => {});
      }

      if (canTryMp3()) {
        activeEngine = "mp3";
        bgAudio.volume = 0.55;
        let playPromise;
        try {
          playPromise = bgAudio.play();
        } catch (_err) {
          mp3Unavailable = true;
          startWebAudioFallback();
          return;
        }

        if (playPromise && typeof playPromise.then === "function") {
          playPromise
            .then(() => {
              if (token !== playToken || !isPlaying) {
                bgAudio.pause();
                return;
              }
              // MP3 is playing cleanly — keep fallback AudioContext suspended
              if (audioCtx && audioCtx.state === "running") {
                audioCtx.suspend().catch(() => {});
              }
            })
            .catch(() => {
              if (token !== playToken || !isPlaying || activeEngine !== "mp3") {
                return;
              }
              mp3Unavailable = true;
              startWebAudioFallback();
            });
        }
      } else {
        startWebAudioFallback();
      }
    }

    function stopMelody() {
      playToken += 1;
      isPlaying = false;
      activeEngine = null;

      if (bgAudio && !bgAudio.paused) {
        bgAudio.pause();
      }
      stopWebAudioFallback();
      setPlayingUI(false);
    }

    function toggleMelody() {
      if (isPlaying) {
        stopMelody();
      } else {
        startMelody();
      }
    }

    // Wire both triggers to the single synced controller
    if (musicBtn) {
      musicBtn.addEventListener("click", toggleMelody);
    }
    if (musicBoxTrigger) {
      musicBoxTrigger.addEventListener("click", toggleMelody);
    }

    // Initialize clean resting UI state
    setPlayingUI(false);

    return {
      startMelody,
      stopMelody,
      toggleMelody,
      setPlayingUI,
    };
  }

  // =========================================================================
  // 3. ScrollCraft Act Choreography, Header State, Reveals & Smooth Anchors
  // =========================================================================
  function createScrollCraft(unlockGateImmediately) {
    const hero = document.getElementById("hero");
    const acts = Array.from(document.querySelectorAll("[data-sc-act]"));
    const pinnedActs = Array.from(document.querySelectorAll("[data-sc-pin]"));
    const revealSet = new Set();
    const drawPaths = [];

    // Measure SVG filigree paths for scroll-scrubbed stroke-draw
    document.querySelectorAll("[data-sc-draw] path").forEach((path) => {
      try {
        const len = path.getTotalLength();
        if (!len || !Number.isFinite(len)) return;
        const parentAct = path.closest("[data-sc-act]");
        path.style.strokeDasharray = `${len.toFixed(2)}`;
        path.style.strokeDashoffset = isReducedMotion()
          ? "0"
          : `${len.toFixed(2)}`;
        drawPaths.push({ path, len, parentAct });
      } catch (_err) {
        // Ignore unmeasurable hidden SVG paths
      }
    });

    // Tag direct content children of editorial containers with .reveal
    REVEAL_CONTAINERS.forEach((selector) => {
      document.querySelectorAll(selector).forEach((container) => {
        Array.from(container.children).forEach((child) => {
          const tag = child.tagName;
          if (tag === "TEMPLATE" || tag === "SCRIPT" || tag === "STYLE") return;
          child.classList.add("reveal");
          revealSet.add(child);
        });
      });
    });

    // Also include any pre-marked .reveal elements
    document.querySelectorAll(".reveal").forEach((el) => revealSet.add(el));

    const revealElements = Array.from(revealSet);
    let revealObserver = null;

    function markVisibleReveals() {
      const reduce = isReducedMotion();
      const vh = window.innerHeight || 800;

      revealElements.forEach((el) => {
        if (el.classList.contains("is-in")) return;
        if (reduce) {
          el.classList.add("is-in");
          if (revealObserver) revealObserver.unobserve(el);
          return;
        }
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.96 && rect.bottom > 0) {
          el.classList.add("is-in");
          if (revealObserver) revealObserver.unobserve(el);
        }
      });
    }

    if ("IntersectionObserver" in window && !isReducedMotion()) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -6% 0px", threshold: 0.01 }
      );

      revealElements.forEach((el) => revealObserver.observe(el));
    } else {
      revealElements.forEach((el) => el.classList.add("is-in"));
    }

    // rAF-throttled scroll progress + header state
    let scrollTicking = false;

    function updateScrollProgress() {
      scrollTicking = false;

      const y = window.scrollY || window.pageYOffset || 0;
      const vh = window.innerHeight || 1;
      const docHeight = document.documentElement.scrollHeight || vh;
      const maxScroll = Math.max(1, docHeight - vh);
      const reduce = isReducedMotion();

      document.body.classList.toggle("is-scrolled", y > 40);

      // Global chapter progress thread (--scroll-p)
      const globalP = reduce ? 0 : clamp(y / maxScroll, 0, 1);
      root.style.setProperty("--scroll-p", globalP.toFixed(4));

      // Per-act normalized scroll progress (--act-p)
      const actProgressMap = new Map();
      for (let i = 0; i < acts.length; i += 1) {
        const act = acts[i];
        if (reduce) {
          act.style.setProperty("--act-p", "0.5");
          actProgressMap.set(act, 0.5);
          continue;
        }
        const rect = act.getBoundingClientRect();
        const span = vh + rect.height;
        const p = span > 0 ? clamp((vh - rect.top) / span, 0, 1) : 0;
        act.style.setProperty("--act-p", p.toFixed(4));
        actProgressMap.set(act, p);
      }

      // Dedicated sticky runway progress (--pin-p & --hero-p)
      for (let i = 0; i < pinnedActs.length; i += 1) {
        const act = pinnedActs[i];
        let pinP = 0;
        if (!reduce) {
          const rect = act.getBoundingClientRect();
          const runway = Math.max(1, act.offsetHeight - vh);
          pinP = clamp(-rect.top / runway, 0, 1);
        }
        act.style.setProperty("--pin-p", pinP.toFixed(4));
        if (act === hero) {
          hero.style.setProperty("--hero-p", pinP.toFixed(4));
        }
      }

      // Scroll-scrubbed SVG stroke-draw (0.06 -> 0.42 act progress)
      for (let i = 0; i < drawPaths.length; i += 1) {
        const item = drawPaths[i];
        if (reduce) {
          item.path.style.strokeDashoffset = "0";
          continue;
        }
        const actP = item.parentAct
          ? actProgressMap.get(item.parentAct) ?? 0
          : globalP;
        const drawP = clamp((actP - 0.06) / 0.36, 0, 1);
        item.path.style.strokeDashoffset = (item.len * (1 - drawP)).toFixed(2);
      }
    }

    function scheduleScrollUpdate() {
      if (scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollProgress);
    }

    window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
    window.addEventListener("resize", scheduleScrollUpdate, { passive: true });

    // Smooth anchor navigation for internal links
    document.addEventListener("click", (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link) return;

      const href = link.getAttribute("href");
      if (!href || href.length <= 1) return;

      const targetId = decodeURIComponent(href.slice(1));
      const target = document.getElementById(targetId);
      if (!target) return;

      event.preventDefault();
      if (typeof unlockGateImmediately === "function") {
        unlockGateImmediately();
      }

      target.scrollIntoView({
        behavior: isReducedMotion() ? "auto" : "smooth",
        block: "start",
      });

      if (window.history && typeof window.history.pushState === "function") {
        window.history.pushState(null, "", href);
      }
    });

    // Initial computation
    updateScrollProgress();
    markVisibleReveals();

    return {
      markVisibleReveals,
      updateScrollProgress,
    };
  }

  // =========================================================================
  // 4. Prologue Carved Jaali Gate (#gate, #openGate)
  // =========================================================================
  function initGate(melody, onGateUnlocked) {
    const gate = document.getElementById("gate");
    const openBtn = document.getElementById("openGate");
    let unlocked = false;
    let opening = false;

    function unlockImmediately() {
      if (unlocked) return;
      unlocked = true;
      opening = false;
      document.body.classList.remove("is-gated", "is-opening");
      document.body.classList.add("is-open");
      if (gate) {
        gate.hidden = true;
      }
      if (typeof onGateUnlocked === "function") {
        onGateUnlocked();
      }
    }

    // Deep-link or ?open bypass
    const shouldBypass =
      window.location.hash.length > 1 ||
      new URLSearchParams(window.location.search).has("open");

    if (!gate || shouldBypass) {
      unlockImmediately();
      return { unlockImmediately };
    }

    if (openBtn) {
      openBtn.addEventListener("click", () => {
        if (unlocked || opening) return;
        opening = true;

        if (melody) {
          melody.startMelody();
        }

        window.scrollTo(0, 0);
        document.body.classList.add("is-opening");

        const delay = isReducedMotion() ? 250 : 1400;
        window.setTimeout(() => {
          unlocked = true;
          opening = false;
          document.body.classList.remove("is-gated", "is-opening");
          document.body.classList.add("is-open");
          gate.hidden = true;

          if (typeof onGateUnlocked === "function") {
            onGateUnlocked();
          }
        }, delay);
      });
    }

    return { unlockImmediately };
  }

  // =========================================================================
  // 5. Calm Upper-Sky Starlight Canvas (#starlight)
  // =========================================================================
  function initStarlight() {
    const canvas = document.getElementById("starlight");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const STAR_COUNT = 70;
    const SKY_RATIO = 0.45;
    const PALETTE = [
      [246, 224, 174], // warm pale gold
      [255, 245, 220], // champagne ivory
      [226, 192, 126], // antique gold
    ];

    let width = 0;
    let height = 0;
    let dpr = 1;
    let stars = [];
    let rafId = null;

    function buildStars() {
      const skyHeight = height * SKY_RATIO;
      stars = new Array(STAR_COUNT);

      for (let i = 0; i < STAR_COUNT; i += 1) {
        // Gently bias density higher in the upper sky, strictly y < 0.45 * height
        const yNorm = Math.pow(Math.random(), 1.3);
        const y = yNorm * skyHeight;
        const verticalFade = 1 - Math.pow(yNorm, 1.7);
        const tint = PALETTE[i % PALETTE.length];

        stars[i] = {
          x: Math.random() * width,
          y,
          r: 0.45 + Math.random() * 0.85,
          baseAlpha: (0.1 + Math.random() * 0.28) * (0.35 + 0.65 * verticalFade),
          amp: (0.05 + Math.random() * 0.14) * (0.4 + 0.6 * verticalFade),
          speed: 0.0005 + Math.random() * 0.0012,
          phase: Math.random() * Math.PI * 2,
          hasHalo: i % 9 === 0,
          rgb: `${tint[0]}, ${tint[1]}, ${tint[2]}`,
        };
      }
    }

    function resize() {
      width = window.innerWidth || 1;
      height = window.innerHeight || 1;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      buildStars();
      drawFrame(performance.now());
    }

    function drawFrame(now) {
      ctx.clearRect(0, 0, width, height);
      const reduce = isReducedMotion();

      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        const twinkle = reduce
          ? 0
          : Math.sin(now * s.speed + s.phase) * s.amp;
        const alpha = clamp(s.baseAlpha + twinkle, 0.02, 0.46);

        if (s.hasHalo) {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * 2.4, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${s.rgb}, ${(alpha * 0.16).toFixed(3)})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.rgb}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }
    }

    function stopLoop() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function startLoop() {
      if (rafId !== null || document.hidden || isReducedMotion()) return;
      const tick = (now) => {
        if (document.hidden || isReducedMotion()) {
          rafId = null;
          return;
        }
        drawFrame(now);
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    let resizeTimer = null;
    window.addEventListener(
      "resize",
      () => {
        if (resizeTimer) window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(resize, 150);
      },
      { passive: true }
    );

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    });

    if (typeof motionQuery.addEventListener === "function") {
      motionQuery.addEventListener("change", () => {
        if (isReducedMotion()) {
          stopLoop();
          drawFrame(performance.now());
        } else {
          startLoop();
        }
      });
    }

    resize();
    startLoop();
  }

  // =========================================================================
  // 6. Live IST Countdown (#cd-d, #cd-h, #cd-m, #cd-s)
  // =========================================================================
  function initCountdown() {
    const elD = document.getElementById("cd-d");
    const elH = document.getElementById("cd-h");
    const elM = document.getElementById("cd-m");
    const elS = document.getElementById("cd-s");
    if (!elD && !elH && !elM && !elS) return;

    const pad2 = (n) => String(n).padStart(2, "0");
    let timerId = null;

    function render() {
      const diff = RUKSATI_TARGET_MS - Date.now();
      if (diff <= 0) {
        if (elD) elD.textContent = "00";
        if (elH) elH.textContent = "00";
        if (elM) elM.textContent = "00";
        if (elS) elS.textContent = "00";
        if (timerId !== null) {
          window.clearInterval(timerId);
          timerId = null;
        }
        return;
      }

      const totalSec = Math.floor(diff / 1000);
      const days = Math.floor(totalSec / 86400);
      const hours = Math.floor((totalSec % 86400) / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;

      if (elD) elD.textContent = pad2(days);
      if (elH) elH.textContent = pad2(hours);
      if (elM) elM.textContent = pad2(mins);
      if (elS) elS.textContent = pad2(secs);
    }

    render();
    timerId = window.setInterval(render, 1000);
  }

  // =========================================================================
  // Boot
  // =========================================================================
  function init() {
    initRSVP();
    const melody = createMelodyController();

    let scrollCraft = null;
    const gate = initGate(melody, () => {
      if (scrollCraft) {
        scrollCraft.updateScrollProgress();
        scrollCraft.markVisibleReveals();
      }
    });

    scrollCraft = createScrollCraft(gate.unlockImmediately);
    initStarlight();
    initCountdown();

    // Mark ScrollCraft initialized
    root.classList.add("sc-ready");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
