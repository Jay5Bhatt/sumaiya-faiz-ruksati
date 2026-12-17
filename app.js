/**
 * Dr. Sumaiya & Md. Faiz — Wedding Invitation
 * ScrollCraft Motion, Split Floral Ivory Gate, Instant-Start Melody,
 * Drifting Watercolor Rose Petals & Live IST Countdown.
 */
(() => {
  "use strict";

  const root = document.documentElement;
  root.classList.add("js");

  const RUKSATI_TARGET_MS = new Date("2027-01-14T20:00:00+05:30").getTime();

  const REVEAL_CONTAINERS = [
    ".verse-folio",
    ".invite-arch",
    ".ruksati-inner",
    ".countdown-inner",
    ".close-inner",
  ];

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isReducedMotion = () => motionQuery.matches;
  const clamp = (n, min, max) => (n < min ? min : n > max ? max : n);

  // =========================================================================
  // 1. Instant-Start Wedding Melody (MP3 first on synchronous tap + fallback)
  // =========================================================================
  function createMelodyController() {
    const bgAudio = document.getElementById("bgAudio");
    const musicBtn = document.getElementById("musicBtn");
    const musicLabel = musicBtn ? musicBtn.querySelector(".music-label") : null;

    let isPlaying = false;
    let userPaused = false;
    let activeEngine = null; // "mp3" | "webaudio" | null
    let mp3Unavailable = false;
    let playToken = 0;

    // Fallback Web Audio API Raag Yaman chime (only used if MP3 fails)
    let audioCtx = null;
    let masterGain = null;
    let phraseTimer = null;
    let suspendTimer = null;

    const YAMAN_PHRASE = [
      [0.15, 246.94, 2.6, 0.7],
      [1.15, 293.66, 2.8, 0.82],
      [2.2, 329.63, 3.2, 0.92],
      [3.3, 369.99, 2.8, 0.76],
      [4.35, 392.0, 3.5, 0.88],
      [5.65, 440.0, 2.6, 0.78],
      [6.55, 493.88, 2.8, 0.82],
      [7.45, 523.25, 3.4, 0.9],
      [8.65, 392.0, 2.8, 0.74],
      [9.45, 329.63, 2.8, 0.78],
      [10.2, 293.66, 2.8, 0.72],
      [10.95, 261.63, 3.8, 0.94],
    ];
    const PHRASE_LOOP_MS = 12200;
    const TARGET_MASTER_GAIN = 0.05;

    function setPlayingUI(playing) {
      const pressed = playing ? "true" : "false";
      if (musicBtn) {
        musicBtn.setAttribute("aria-pressed", pressed);
        musicBtn.classList.toggle("is-playing", playing);
      }
      if (musicLabel) {
        musicLabel.textContent = playing ? "Pause melody" : "Play melody";
      }
    }

    if (bgAudio) {
      bgAudio.loop = true;
      bgAudio.preload = "auto";
      bgAudio.volume = 0.65;

      bgAudio.addEventListener("error", () => {
        mp3Unavailable = true;
        if (isPlaying && activeEngine === "mp3") {
          startWebAudioFallback();
        }
      });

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

    function ensureAudioContext() {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      if (!audioCtx) {
        audioCtx = new Ctor();
        masterGain = audioCtx.createGain();
        masterGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
        const filter = audioCtx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1600, audioCtx.currentTime);
        masterGain.connect(filter);
        filter.connect(audioCtx.destination);
      }
      return audioCtx;
    }

    function scheduleSoftNote(ctx, dest, startTime, freq, decay, vel) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(Math.max(0.001, vel * 0.78), startTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.08 + decay);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(startTime);
      osc.stop(startTime + 0.2 + decay);
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
      };
    }

    function schedulePhraseCycle() {
      if (!isPlaying || activeEngine !== "webaudio" || !audioCtx || !masterGain) {
        return;
      }
      const now = audioCtx.currentTime + 0.04;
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
        masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
        masterGain.gain.linearRampToValueAtTime(TARGET_MASTER_GAIN, now + 0.6);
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
      masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      if (suspendTimer) window.clearTimeout(suspendTimer);
      suspendTimer = window.setTimeout(() => {
        if (!isPlaying && audioCtx && audioCtx.state === "running") {
          audioCtx.suspend().catch(() => {});
        }
      }, 420);
    }

    function startMelody() {
      if (isPlaying) return;
      userPaused = false;
      const token = ++playToken;

      if (bgAudio && !mp3Unavailable && !bgAudio.error) {
        activeEngine = "mp3";
        bgAudio.volume = 0.65;
        isPlaying = true;
        setPlayingUI(true);

        let playPromise;
        try {
          // Direct synchronous call inside the user tap gesture (no AudioContext interference)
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
              }
            })
            .catch(() => {
              if (token !== playToken || !isPlaying || activeEngine !== "mp3") {
                return;
              }
              if (bgAudio.error || bgAudio.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
                mp3Unavailable = true;
                startWebAudioFallback();
              } else {
                // Autoplay gesture missed — reset clean UI and resume on next user tap
                isPlaying = false;
                activeEngine = null;
                setPlayingUI(false);
                attachUnlockOnce();
              }
            });
        }
      } else {
        startWebAudioFallback();
      }
    }

    function stopMelody() {
      userPaused = true;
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

    let unlockAttached = false;
    function attachUnlockOnce() {
      if (unlockAttached) return;
      unlockAttached = true;
      const resumeOnTap = () => {
        unlockAttached = false;
        if (!userPaused && !isPlaying) {
          startMelody();
        }
      };
      document.addEventListener("pointerdown", resumeOnTap, { once: true, passive: true });
      document.addEventListener("touchend", resumeOnTap, { once: true, passive: true });
    }

    if (musicBtn) {
      musicBtn.addEventListener("click", toggleMelody);
    }

    setPlayingUI(false);

    return {
      startMelody,
      stopMelody,
      toggleMelody,
      isPlaying: () => isPlaying,
    };
  }

  // =========================================================================
  // 2. ScrollCraft Choreography, Pinned Runways & Scrubbed SVG Stroke-Draw
  // =========================================================================
  function createScrollCraft(unlockGateImmediately) {
    const hero = document.getElementById("hero");
    const acts = Array.from(document.querySelectorAll("[data-sc-act]"));
    const pinnedActs = Array.from(document.querySelectorAll("[data-sc-pin]"));
    const revealSet = new Set();
    const drawPaths = [];

    document.querySelectorAll("[data-sc-draw] path").forEach((path) => {
      try {
        const len = path.getTotalLength();
        if (!len || !Number.isFinite(len)) return;
        const parentAct = path.closest("[data-sc-act]");
        path.style.strokeDasharray = `${len.toFixed(2)}`;
        path.style.strokeDashoffset = isReducedMotion() ? "0" : `${len.toFixed(2)}`;
        drawPaths.push({ path, len, parentAct });
      } catch (_err) {
        // Ignore unmeasurable hidden paths
      }
    });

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

    let scrollTicking = false;

    function updateScrollProgress() {
      scrollTicking = false;

      const y = window.scrollY || window.pageYOffset || 0;
      const vh = window.innerHeight || 1;
      const docHeight = document.documentElement.scrollHeight || vh;
      const maxScroll = Math.max(1, docHeight - vh);
      const reduce = isReducedMotion();

      document.body.classList.toggle("is-scrolled", y > 40);

      const globalP = reduce ? 0 : clamp(y / maxScroll, 0, 1);
      root.style.setProperty("--scroll-p", globalP.toFixed(4));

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

      for (let i = 0; i < drawPaths.length; i += 1) {
        const item = drawPaths[i];
        if (reduce) {
          item.path.style.strokeDashoffset = "0";
          continue;
        }
        const actP = item.parentAct
          ? actProgressMap.get(item.parentAct) ?? 0
          : globalP;
        const drawP = clamp((actP - 0.05) / 0.34, 0, 1);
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

    updateScrollProgress();
    markVisibleReveals();

    return {
      markVisibleReveals,
      updateScrollProgress,
    };
  }

  // =========================================================================
  // 3. Prologue Double-Fold Floral Gate (#gate, #openGate)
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

    const shouldBypass =
      window.location.hash.length > 1 ||
      new URLSearchParams(window.location.search).has("open");

    if (!gate || shouldBypass) {
      unlockImmediately();
      return { unlockImmediately };
    }

    if (openBtn) {
      openBtn.addEventListener("click", () => {
        // Call startMelody synchronously as the very first action in the tap gesture
        if (melody) {
          melody.startMelody();
        }
        if (unlocked || opening) return;
        opening = true;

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
  // 4. Gentle Watercolor Rose Petals Canvas (#petals)
  // =========================================================================
  function initPetals() {
    const canvas = document.getElementById("petals");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const PETAL_COUNT = 18;
    const TINTS = [
      "229, 166, 180",
      "240, 196, 206",
      "216, 132, 154",
    ];

    let width = 0;
    let height = 0;
    let dpr = 1;
    let petals = [];
    let rafId = null;
    let lastTime = 0;

    function createPetal(randomY) {
      return {
        x: Math.random() * (width || 1200),
        y: randomY ? Math.random() * (height || 800) : -24 - Math.random() * 60,
        rx: 4.5 + Math.random() * 4.5,
        ry: 2.6 + Math.random() * 2.4,
        vy: 14 + Math.random() * 16,
        vx: -6 + Math.random() * 12,
        swayAmp: 12 + Math.random() * 18,
        swayFreq: 0.45 + Math.random() * 0.55,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.55,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.34 + Math.random() * 0.28,
        rgb: TINTS[Math.floor(Math.random() * TINTS.length)],
      };
    }

    function buildPetals() {
      petals = Array.from({ length: PETAL_COUNT }, () => createPetal(true));
    }

    function resize() {
      width = window.innerWidth || 1;
      height = window.innerHeight || 1;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!petals.length) buildPetals();
      drawFrame(0);
    }

    function drawFrame(dtSeconds) {
      ctx.clearRect(0, 0, width, height);
      const reduce = isReducedMotion();
      const tSec = performance.now() * 0.001;

      for (let i = 0; i < petals.length; i += 1) {
        const p = petals[i];
        if (!reduce && dtSeconds > 0) {
          p.y += p.vy * dtSeconds;
          p.x += (p.vx + Math.sin(tSec * p.swayFreq + p.phase) * p.swayAmp * 0.35) * dtSeconds;
          p.rot += p.rotSpeed * dtSeconds;

          if (p.y > height + 30) {
            petals[i] = createPetal(false);
          } else if (p.x < -30) {
            p.x = width + 24;
          } else if (p.x > width + 30) {
            p.x = -24;
          }
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.beginPath();
        ctx.moveTo(0, -p.ry);
        ctx.bezierCurveTo(p.rx * 0.9, -p.ry * 0.9, p.rx, p.ry * 0.8, 0, p.ry);
        ctx.bezierCurveTo(-p.rx, p.ry * 0.8, -p.rx * 0.9, -p.ry * 0.9, 0, -p.ry);
        ctx.fillStyle = `rgba(${p.rgb}, ${p.alpha.toFixed(3)})`;
        ctx.fill();
        ctx.restore();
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
      lastTime = performance.now();
      const tick = (now) => {
        if (document.hidden || isReducedMotion()) {
          rafId = null;
          return;
        }
        const dt = Math.min(0.05, Math.max(0, (now - lastTime) * 0.001));
        lastTime = now;
        drawFrame(dt);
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
          drawFrame(0);
        } else {
          startLoop();
        }
      });
    }

    resize();
    startLoop();
  }

  // =========================================================================
  // 5. Live IST Countdown (#cd-d, #cd-h, #cd-m, #cd-s)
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
    const melody = createMelodyController();

    let scrollCraft = null;
    const gate = initGate(melody, () => {
      if (scrollCraft) {
        scrollCraft.updateScrollProgress();
        scrollCraft.markVisibleReveals();
      }
    });

    scrollCraft = createScrollCraft(gate.unlockImmediately);
    initPetals();
    initCountdown();

    root.classList.add("sc-ready");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
