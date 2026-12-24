/* ==========================================================================
   Digital-Identity · Seamless Story Runway & Cross-Theme Dissolve Bridge
   - Fixed full-viewport MacroBite -> Bingo -> Kevin Ecosystem stages (zero box seams)
   - Smooth dual-blended RGB + aurora backdrop dissolves across themes
   - Exact document-relative scroll math (safe inside position:relative wrappers)
   - Full Lenis instant/animated sync + iframe wheel/touch/keyboard forwarding
   - Pauses offscreen story rAF loops for 60-90fps desktop & mobile craft
   ========================================================================== */
(() => {
  "use strict";

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0 || 1e-6), 0, 1);
    return t * t * (3 - 2 * t);
  };

  const themeLayer = document.getElementById("story-theme-layer");
  const runways = Array.from(document.querySelectorAll(".story-runway[data-story]"));
  if (!themeLayer || !runways.length) return;

  const heroGrid = document.querySelector(".hero .hero-grid");
  const heroCue = document.querySelector(".hero .scroll-cue");

  const THEME_PALETTES = {
    macrobite: {
      bg: [8, 5, 3],
      glowA: [253, 163, 11, 0.24],
      glowB: [192, 54, 77, 0.16],
      glowPosA: "24% 28%",
      glowPosB: "78% 72%"
    },
    bingo: {
      bg: [7, 8, 12],
      glowA: [248, 250, 252, 0.09],
      glowB: [124, 58, 237, 0.18],
      glowPosA: "68% 36%",
      glowPosB: "26% 68%"
    },
    kevin: {
      bg: [7, 8, 10],
      glowA: [34, 211, 238, 0.16],
      glowB: [168, 85, 247, 0.15],
      glowPosA: "50% 48%",
      glowPosB: "22% 30%"
    }
  };

  const items = runways.map((el) => {
    const id = el.getAttribute("data-story");
    const iframe = el.querySelector("iframe[data-story-frame]");
    const veil = el.querySelector(".story-stage-veil");
    return {
      id,
      el,
      iframe,
      veil,
      palette: THEME_PALETTES[id] || THEME_PALETTES.kevin,
      ready: false,
      active: null,
      lastSentT: -1,
      progress: 0,
      entry: 0,
      holdStart: 0.04,
      holdEnd: 0.96
    };
  });

  // Always compute document-absolute Y (never offsetTop, which is relative to .stories-flow)
  function getDocTop(el) {
    return el.getBoundingClientRect().top + window.scrollY;
  }

  function maxScrollY() {
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }

  function scrollPageBy(deltaY) {
    const lenis = window.__diLenis;
    const maxY = maxScrollY();
    if (lenis && typeof lenis.scrollTo === "function") {
      const base = typeof lenis.targetScroll === "number" ? lenis.targetScroll : window.scrollY;
      const next = clamp(base + deltaY, 0, maxY);
      lenis.scrollTo(next, { duration: 0.65, easing: (t) => 1 - Math.pow(1 - t, 3) });
    } else {
      window.scrollBy({ top: deltaY, behavior: "instant" });
    }
  }

  function scrollPageTo(y, instant = false) {
    const lenis = window.__diLenis;
    const dest = clamp(y, 0, maxScrollY());
    if (instant) {
      if (lenis && typeof lenis.scrollTo === "function") {
        lenis.scrollTo(dest, { immediate: true, force: true });
      }
      window.scrollTo({ top: dest, behavior: "instant" });
    } else if (lenis && typeof lenis.scrollTo === "function") {
      lenis.scrollTo(dest, { duration: 0.95, easing: (t) => 1 - Math.pow(1 - t, 3) });
    } else {
      window.scrollTo({ top: dest, behavior: "smooth" });
    }
  }

  function postTo(item, msg) {
    if (!item.iframe || !item.iframe.contentWindow) return;
    try {
      item.iframe.contentWindow.postMessage(msg, "*");
    } catch {}
  }

  function setItemActive(item, shouldBeActive) {
    if (item.active === shouldBeActive) return;
    item.active = shouldBeActive;
    if (!shouldBeActive && (item.progress <= 0.001 || item.progress >= 0.999)) {
      // Settle cleanly at bookend (0 or 1) before pausing rAF so iframes never freeze mid-slide
      postTo(item, { type: "story:set", t: item.progress, instant: true });
    } else if (shouldBeActive) {
      // Force fresh progress sync whenever an iframe wakes back up
      item.lastSentT = -1;
    }
    postTo(item, { type: "story:active", active: shouldBeActive });
  }

  // Re-sync reliably regardless of whether iframe finished loading before or after this script
  for (const item of items) {
    if (item.iframe) {
      item.iframe.addEventListener("load", () => {
        item.ready = true;
        item.lastSentT = -1;
        update(true);
        postTo(item, { type: "story:active", active: Boolean(item.active) });
      });
    }
  }

  // Listen for wheel, touch, keyboard, jump, replay, and ready messages from embedded stories
  window.addEventListener("message", (ev) => {
    const d = ev.data;
    if (!d || typeof d !== "object" || !d.story) return;
    const item = items.find((it) => it.id === d.story);
    if (!item) return;

    if (d.type === "story:ready") {
      item.ready = true;
      item.lastSentT = -1;
      update(true);
      postTo(item, { type: "story:active", active: Boolean(item.active) });
    } else if (d.type === "story:wheel") {
      const raw = d.deltaMode === 1 ? d.deltaY * 32
                : d.deltaMode === 2 ? d.deltaY * window.innerHeight
                : d.deltaY;
      scrollPageBy(clamp(raw * 0.92, -320, 320));
    } else if (d.type === "story:replay") {
      scrollPageTo(getDocTop(item.el) + 6, false);
    } else if (d.type === "story:jump" && typeof d.t === "number") {
      const usable = Math.max(1, item.el.offsetHeight - window.innerHeight);
      const frac = lerp(item.holdStart, item.holdEnd, clamp(d.t, 0, 1));
      scrollPageTo(getDocTop(item.el) + usable * frac, false);
    }
  });

  // Track smooth background theme state
  let currentThemeOp = 0;
  let lastBgKey = "";
  let inStoryState = false;
  let rafId = 0;

  function update(forceInstant = false) {
    rafId = 0;
    const vh = window.innerHeight || 900;
    const root = document.documentElement;

    let blendR = 0, blendG = 0, blendB = 0, weightSum = 0;
    const activeGlows = [];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const rect = item.el.getBoundingClientRect();
      const usable = Math.max(1, rect.height - vh);
      const isFirst = i === 0;
      const isLast = i === items.length - 1;

      // Theme curtain weight:
      // - First story keys off scrollY vs docTop so both desktop & shorter mobile heroes stay 100% pure at scrollY = 0
      // - Between adjacent stories, wide overlap keeps clamped totalThemeOp locked at 1.000 (zero light flash)
      // - Last story dissolves out completely before #projects reaches mid-screen
      let themeEnter;
      if (isFirst) {
        const docTop = rect.top + window.scrollY;
        const startY = Math.max(vh * 0.08, docTop - vh * 0.92);
        const endY = Math.max(startY + 120, docTop - vh * 0.14);
        themeEnter = smoothstep(startY, endY, window.scrollY);
      } else {
        themeEnter = smoothstep(vh * 1.10, vh * 0.18, rect.top);
      }
      const themeExit = isLast
        ? smoothstep(vh * 0.18, vh * 0.68, rect.bottom)
        : smoothstep(vh * -0.10, vh * 0.78, rect.bottom);

      // Full-viewport stage dissolve (non-overlapping across 14vh gaps -> zero double exposure, zero seams)
      const enterOp = isFirst
        ? smoothstep(vh * 0.34, vh * 0.02, rect.top) * smoothstep(0.80, 0.99, themeEnter)
        : smoothstep(vh * 0.44, vh * 0.02, rect.top);
      const exitOp = smoothstep(vh * 0.56, vh * 0.94, rect.bottom);
      const vis = enterOp * exitOp;
      item.entry = vis;

      // Scrub progress inside pinned zone (with gentle entrance & finale hold)
      const rawP = clamp(-rect.top / usable, 0, 1);
      const mappedT = clamp((rawP - item.holdStart) / (item.holdEnd - item.holdStart), 0, 1);
      item.progress = mappedT;

      if (item.veil) {
        const settleScale = vis < 0.999
          ? lerp(0.982, 1.0, enterOp) * lerp(0.988, 1.0, exitOp)
          : 1;
        item.veil.style.opacity = vis.toFixed(3);
        item.veil.style.transform = settleScale < 0.9995 ? `scale(${settleScale.toFixed(4)})` : "";
        item.veil.style.visibility = vis > 0.004 ? "visible" : "hidden";
        item.veil.style.pointerEvents = vis >= 0.90 ? "auto" : "none";
      }
      const tw = themeEnter * themeExit;
      if (tw > 0.001) {
        blendR += item.palette.bg[0] * tw;
        blendG += item.palette.bg[1] * tw;
        blendB += item.palette.bg[2] * tw;
        weightSum += tw;
        activeGlows.push({ p: item.palette, w: tw });
      }

      // Pause rAF rendering inside iframes far offscreen to keep 60-90fps battery-friendly
      const nearViewport = rect.bottom > -vh * 0.9 && rect.top < vh * 1.9;
      setItemActive(item, nearViewport);

      // Push normalized scrub progress unconditionally (never gate on one-shot story:ready,
      // which can fire before deferred stories-bridge.js attaches its message listener)
      if (forceInstant || Math.abs(mappedT - item.lastSentT) > 0.0004) {
        item.lastSentT = mappedT;
        postTo(item, { type: "story:set", t: mappedT, instant: forceInstant });
      }
    }

    // Subtle Hero camera glide as MacroBite's espresso curtain rises (always 0 at scrollY = 0!)
    const firstDocTop = getDocTop(items[0].el);
    const heroStartY = Math.max(vh * 0.08, firstDocTop - vh * 0.92);
    const heroEndY = Math.max(heroStartY + 120, firstDocTop - vh * 0.20);
    const heroFade = smoothstep(heroStartY, heroEndY, window.scrollY);
    if (heroGrid) {
      if (heroFade > 0.002) {
        heroGrid.style.opacity = (1 - heroFade * 0.85).toFixed(3);
        heroGrid.style.transform = `translate3d(0, ${(-heroFade * 28).toFixed(1)}px, 0) scale(${(1 - heroFade * 0.025).toFixed(4)})`;
      } else {
        heroGrid.style.opacity = "";
        heroGrid.style.transform = "";
      }
    }
    if (heroCue) {
      heroCue.style.opacity = heroFade > 0.002 ? (1 - heroFade).toFixed(3) : "";
    }

    // Clamp sum across overlapping stories so dark backdrop stays solid 1.000 between chapters
    const totalThemeOp = clamp(weightSum, 0, 1);
    currentThemeOp = totalThemeOp;
    const isInStory = totalThemeOp > 0.45;
    if (isInStory !== inStoryState) {
      inStoryState = isInStory;
      root.classList.toggle("in-story", isInStory);
    }

    if (weightSum > 0.001 && totalThemeOp > 0.002) {
      const r = Math.round(blendR / weightSum);
      const g = Math.round(blendG / weightSum);
      const b = Math.round(blendB / weightSum);

      const layers = [];
      for (const ag of activeGlows) {
        const nw = ag.w / weightSum;
        if (nw < 0.02) continue;
        const a1 = (ag.p.glowA[3] * nw).toFixed(3);
        const a2 = (ag.p.glowB[3] * nw).toFixed(3);
        layers.push(`radial-gradient(ellipse 68% 58% at ${ag.p.glowPosA}, rgba(${ag.p.glowA[0]}, ${ag.p.glowA[1]}, ${ag.p.glowA[2]}, ${a1}), transparent 68%)`);
        layers.push(`radial-gradient(ellipse 56% 52% at ${ag.p.glowPosB}, rgba(${ag.p.glowB[0]}, ${ag.p.glowB[1]}, ${ag.p.glowB[2]}, ${a2}), transparent 66%)`);
      }
      layers.push(`rgb(${r}, ${g}, ${b})`);
      const bgCss = layers.join(",");

      themeLayer.style.opacity = totalThemeOp.toFixed(3);
      if (bgCss !== lastBgKey) {
        lastBgKey = bgCss;
        themeLayer.style.background = bgCss;
      }
    } else {
      themeLayer.style.opacity = "0";
    }
  }

  function scheduleUpdate() {
    if (!rafId) rafId = requestAnimationFrame(() => update(false));
  }

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", () => update(true), { passive: true });
  window.addEventListener("load", () => {
    for (const item of items) {
      item.lastSentT = -1;
      postTo(item, { type: "story:ping" });
    }
    update(true);
  });

  // Public helper for smooth verification & navigation
  window.__PORTFOLIO_STORIES__ = {
    jumpTo(storyId, normT = 0, instant = true) {
      const item = items.find((it) => it.id === storyId);
      if (!item) return null;
      const usable = Math.max(1, item.el.offsetHeight - window.innerHeight);
      const frac = lerp(item.holdStart, item.holdEnd, clamp(normT, 0, 1));
      const dest = getDocTop(item.el) + usable * frac;
      scrollPageTo(dest, instant);
      if (instant) update(true);
      return this.state();
    },
    scrollToY(y, instant = true) {
      scrollPageTo(y, instant);
      if (instant) update(true);
      return this.state();
    },
    state() {
      return {
        scrollY: Math.round(window.scrollY),
        themeOpacity: Number(currentThemeOp.toFixed(3)),
        inStory: inStoryState,
        stories: items.map((it) => ({
          id: it.id,
          ready: it.ready,
          active: it.active,
          entry: Number(it.entry.toFixed(3)),
          progress: Number(it.progress.toFixed(3)),
          docTop: Math.round(getDocTop(it.el)),
          top: Math.round(it.el.getBoundingClientRect().top),
          bottom: Math.round(it.el.getBoundingClientRect().bottom)
        }))
      };
    }
  };

  for (const item of items) {
    postTo(item, { type: "story:ping" });
  }
  update(true);
})();
