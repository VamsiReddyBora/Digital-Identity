/* ==========================================================================
   Digital-Identity v4 · Pill Navigation & Bidirectional Kinetic Engine
   - Clean native cursor (no cursor halo circle)
   - Dual-theme switcher (Obsidian Signal Dark / Titanium Studio Light)
   - Floating pill navbar with live scrollspy active indicator
   - Bidirectional scroll choreography (replays scrolling down AND up)
   - Split-word masked headings, cipher scramble eyebrows, rotating role ticker
   - Live CSS-var 3D tilt + specular spotlight + magnetic buttons (60-90fps)
   - GSAP ScrollTrigger scrub parallax + Lenis desktop smooth wheel
   ========================================================================== */
(() => {
  "use strict";

  const projects = Array.isArray(window.PORTFOLIO_PROJECTS) ? window.PORTFOLIO_PROJECTS : [];
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ------------------------------------------------------------------------
     1. Dual Theme Switcher (persisted + circular View Transition wipe)
     ------------------------------------------------------------------------ */
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");

  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "light" ? "#f3f5f9" : "#050609");
    try { localStorage.setItem("di_theme", theme); } catch {}
  }

  // Apply saved or system preference immediately
  try {
    const saved = localStorage.getItem("di_theme");
    if (saved === "light" || saved === "dark") setTheme(saved);
    else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) setTheme("light");
    else setTheme("dark");
  } catch {
    setTheme("dark");
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", (ev) => {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      if (!reduced && typeof document.startViewTransition === "function") {
        const x = ev.clientX;
        const y = ev.clientY;
        const endR = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
        const vt = document.startViewTransition(() => setTheme(next));
        vt.ready.then(() => {
          document.documentElement.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endR}px at ${x}px ${y}px)`] },
            { duration: 520, easing: "cubic-bezier(0.16, 1, 0.3, 1)", pseudoElement: "::view-transition-new(root)" }
          );
        }).catch(() => {});
      } else {
        setTheme(next);
      }
      showToast(next === "light" ? "Titanium Light mode" : "Obsidian Signal Dark mode");
    });
  }

  /* ------------------------------------------------------------------------
     2. Toast Helper
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById("toast");
  let toastTimer = 0;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-open");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-open"), 2200);
  }

  /* ------------------------------------------------------------------------
     3. Cipher Scramble Decode (lightweight rAF)
     ------------------------------------------------------------------------ */
  const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_";
  function scramble(el, finalText, duration = 560) {
    if (!el || reduced) return;
    const start = performance.now();
    const run = (now) => {
      const p = Math.min(1, (now - start) / duration);
      let out = "";
      for (let i = 0; i < finalText.length; i++) {
        const ch = finalText[i];
        if (ch === " " || ch === "·" || ch === "—") { out += ch; continue; }
        out += p >= i / finalText.length ? ch : CHARS[(Math.random() * CHARS.length) | 0];
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(run);
      else el.textContent = finalText;
    };
    requestAnimationFrame(run);
  }

  /* ------------------------------------------------------------------------
     4. Split-Word Masked Headline Reveal
     ------------------------------------------------------------------------ */
  function splitRevealHeadings() {
    const headings = document.querySelectorAll(".kinetic-heading");
    headings.forEach((h) => {
      let idx = 0;
      const walk = (node) => {
        if (node.nodeType === 3) {
          const text = node.textContent;
          if (!text.trim()) return;
          const frag = document.createDocumentFragment();
          text.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const mask = document.createElement("span");
            mask.className = "kw-mask";
            const inner = document.createElement("span");
            inner.className = "kw-inner";
            inner.style.transitionDelay = `${idx * 52}ms`;
            inner.textContent = part;
            idx++;
            mask.appendChild(inner);
            frag.appendChild(mask);
          });
          node.replaceWith(frag);
        } else if (node.nodeType === 1) {
          if (node.classList.contains("serif") || node.classList.contains("grad-accent")) {
            const mask = document.createElement("span");
            mask.className = "kw-mask";
            const clone = node.cloneNode(true);
            clone.classList.add("kw-inner");
            clone.style.transitionDelay = `${idx * 52}ms`;
            idx++;
            mask.appendChild(clone);
            node.replaceWith(mask);
          } else {
            Array.from(node.childNodes).forEach(walk);
          }
        }
      };
      Array.from(h.childNodes).forEach(walk);
    });

    // Bidirectional scroll reveal for hero & section headings + cipher eyebrows
    const heroH = document.querySelector(".hero .kinetic-heading");
    if (heroH) requestAnimationFrame(() => requestAnimationFrame(() => heroH.classList.add("kw-ready")));

    if ("IntersectionObserver" in window && !reduced) {
      const headIo = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const el = entry.target;
          if (entry.isIntersecting) {
            el.classList.add("is-inview");
            const eye = el.querySelector(".eyebrow");
            if (eye) {
              const orig = eye.dataset.origText || eye.textContent.trim();
              eye.dataset.origText = orig;
              scramble(eye, orig, 500);
            }
          } else {
            el.classList.remove("is-inview");
          }
        });
      }, { threshold: 0.15, rootMargin: "-4% 0px -4% 0px" });

      document.querySelectorAll(".section-head").forEach((s) => headIo.observe(s));

      // Replay hero headline smoothly when scrolling back to the very top
      if (heroH) {
        const heroEl = document.querySelector(".hero");
        if (heroEl) {
          const heroIo = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
              heroH.classList.toggle("kw-ready", entry.isIntersecting);
            });
          }, { threshold: 0.12 });
          heroIo.observe(heroEl);
        }
      }
    } else {
      headings.forEach((h) => h.classList.add("kw-ready"));
      document.querySelectorAll(".section-head").forEach((s) => s.classList.add("is-inview"));
    }
  }

  /* ------------------------------------------------------------------------
     5. Rotating Hero Role Ticker
     ------------------------------------------------------------------------ */
  const roleWord = document.getElementById("role-word");
  if (roleWord && !reduced) {
    const roles = [
      "ARM7 Bare-Metal Firmware",
      "Artix-7 FPGA RTL Cores",
      "Linux SocketCAN Vehicles",
      "OpenGL ES Android Overlays",
      "Offline-First Local AI Apps",
    ];
    let ri = 0;
    setInterval(() => {
      roleWord.classList.add("is-out");
      setTimeout(() => {
        ri = (ri + 1) % roles.length;
        roleWord.textContent = roles[ri];
        roleWord.classList.remove("is-out");
        roleWord.classList.add("is-in");
        requestAnimationFrame(() => requestAnimationFrame(() => roleWord.classList.remove("is-in")));
      }, 280);
    }, 2900);
  }

  /* ------------------------------------------------------------------------
     6. Animated Inline Blueprint SVGs for Private Projects
     ------------------------------------------------------------------------ */
  const BLUEPRINTS = {
    orb: `
      <svg viewBox="0 0 640 360" class="proj-blueprint" aria-hidden="true">
        <defs>
          <radialGradient id="bpOrbGlow" cx="50%" cy="50%" r="46%">
            <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.46"/>
            <stop offset="52%" stop-color="#f59e0b" stop-opacity="0.16"/>
            <stop offset="100%" stop-color="#050609" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="640" height="360" fill="#070a11"/>
        <path d="M0 90 H640 M0 180 H640 M0 270 H640 M160 0 V360 M320 0 V360 M480 0 V360" stroke="rgba(148,163,184,0.06)" stroke-width="1"/>
        <circle cx="320" cy="180" r="155" fill="url(#bpOrbGlow)"/>
        <g class="bp-spin">
          <circle cx="320" cy="180" r="102" fill="none" stroke="rgba(56,189,248,0.34)" stroke-width="1.4" stroke-dasharray="12 10"/>
          <circle cx="320" cy="78" r="5" fill="#38bdf8"/>
        </g>
        <circle cx="320" cy="180" r="68" fill="none" stroke="rgba(245,158,11,0.55)" stroke-width="1.6"/>
        <circle class="bp-pulse" cx="320" cy="180" r="42" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" stroke-width="1.8"/>
        <circle cx="320" cy="180" r="14" fill="#fbbf24" opacity="0.9"/>
        <text x="24" y="336" fill="#38bdf8" font-family="JetBrains Mono, monospace" font-size="11">VOICE_INTERACTION // GLSL_ORB</text>
      </svg>`,
    alert: `
      <svg viewBox="0 0 640 360" class="proj-blueprint" aria-hidden="true">
        <defs>
          <radialGradient id="bpAlertGlow" cx="50%" cy="50%" r="48%">
            <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.30"/>
            <stop offset="100%" stop-color="#050609" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="640" height="360" fill="#070a11"/>
        <path d="M0 90 H640 M0 180 H640 M0 270 H640 M160 0 V360 M320 0 V360 M480 0 V360" stroke="rgba(148,163,184,0.06)" stroke-width="1"/>
        <rect width="640" height="360" fill="url(#bpAlertGlow)"/>
        <rect x="248" y="92" width="144" height="176" rx="20" fill="rgba(13,17,25,0.92)" stroke="rgba(56,189,248,0.58)" stroke-width="1.6"/>
        <path class="bp-pulse" d="M294 146 Q320 122 346 146" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/>
        <path d="M282 134 Q320 100 358 134" fill="none" stroke="rgba(245,158,11,0.62)" stroke-width="1.6" stroke-linecap="round"/>
        <rect x="288" y="172" width="64" height="64" rx="10" fill="none" stroke="rgba(241,245,249,0.45)" stroke-width="1.4"/>
        <rect x="298" y="182" width="16" height="16" fill="#38bdf8"/>
        <rect x="326" y="182" width="16" height="16" fill="none" stroke="#f59e0b" stroke-width="1.6"/>
        <rect x="298" y="210" width="16" height="16" fill="none" stroke="#38bdf8" stroke-width="1.6"/>
        <rect x="326" y="210" width="16" height="16" fill="#f59e0b" opacity="0.85"/>
        <line class="bp-scan" x1="276" y1="204" x2="364" y2="204" stroke="#38bdf8" stroke-width="2" opacity="0.85"/>
        <text x="24" y="336" fill="#f59e0b" font-family="JetBrains Mono, monospace" font-size="11">DIRECT_BOOT // NFC &amp; ML_KIT_QR</text>
      </svg>`,
  };

  const getMediaMarkup = (proj) =>
    proj.video
      ? `<video src="${proj.video}" poster="${proj.thumb || ""}" autoplay muted loop playsinline preload="metadata" aria-label="${proj.title} intro video"></video>`
      : proj.thumb
        ? `<img src="${proj.thumb}" alt="${proj.title} preview" loading="lazy" decoding="async" width="640" height="360">`
        : BLUEPRINTS[proj.blueprint] || BLUEPRINTS.orb;

  /* ------------------------------------------------------------------------
     7. Project Catalog Rendering & Filtering
     ------------------------------------------------------------------------ */
  const grid = document.getElementById("projects-grid");
  const filterBtns = document.querySelectorAll("[data-filter]");
  const stackFilterBtns = document.querySelectorAll("[data-stack-filter]");
  const countLabel = document.getElementById("projects-count");
  let activeFilter = "all";
  let activeStack = null;

  const STORY_IDS = new Set(["macrobite", "bingo", "kevin-orb", "kevin-control", "kevin-alert"]);
  const gridProjects = projects.filter((p) => !STORY_IDS.has(p.id));

  function updateCounts() {
    document.querySelectorAll("[data-count]").forEach((el) => {
      const key = el.getAttribute("data-count");
      el.textContent = String(key === "all" ? gridProjects.length : gridProjects.filter((p) => p.category === key).length);
    });
  }

  const FX_LABELS = {
    peel: "Edge Peel",
    carpet: "Carpet Unfold",
    book: "Page Flip",
    origami: "Corner Tuck",
    curtain: "Curtain",
    float: "Depth Lift",
    wave: "Wave Tilt",
  };
  let activeCardFx = "peel";
  try {
    const savedFx = localStorage.getItem("di_card_fx");
    if (savedFx && FX_LABELS[savedFx]) activeCardFx = savedFx;
  } catch (e) {}

  function applyCardFxStyle(card, idx, peel, eased, signed) {
    const shadowSpread = (eased * 28).toFixed(1);
    card.style.clipPath = "none";
    card.style.webkitClipPath = "none";
    card.style.removeProperty("--peel-bg");

    if (activeCardFx === "carpet") {
      // Special diagonal unfold: rolls out from bottom-right corner -> top-left corner
      const u = Math.max(0.06, 1 - eased);
      const d = 200 * (1 - u);
      let poly;
      if (d >= 100) {
        const k = (d - 100).toFixed(2);
        poly = `polygon(${k}% 100%, 100% 100%, 100% ${k}%)`;
      } else {
        const k = d.toFixed(2);
        poly = `polygon(0% ${k}%, ${k}% 0%, 100% 0%, 100% 100%, 0% 100%)`;
      }
      card.style.clipPath = poly;
      card.style.webkitClipPath = poly;
      card.style.transformOrigin = "100% 100%";
      const rotX = (-signed * 14).toFixed(2);
      const rotY = (signed * 14).toFixed(2);
      const shift = (eased * 14).toFixed(2);
      const scale = (1 - eased * 0.04).toFixed(4);
      card.style.transform = `translate3d(${shift}px, ${shift}px, ${(-eased * 34).toFixed(1)}px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${scale})`;
      card.style.opacity = (1 - eased * 0.16).toFixed(3);
      const foldPos = Math.max(0, Math.min(100, d / 2));
      card.style.setProperty("--peel-bg", `linear-gradient(135deg, rgba(255,255,255,0) ${Math.max(0, foldPos - 14).toFixed(1)}%, rgba(255,255,255,0.28) ${foldPos.toFixed(1)}%, rgba(0,0,0,0.45) ${Math.min(100, foldPos + 12).toFixed(1)}%, rgba(0,0,0,0) ${Math.min(100, foldPos + 28).toFixed(1)}%)`);
      card.style.setProperty("--peel-sheen", (eased * 0.95).toFixed(3));
      card.style.boxShadow = `0 ${(10 + eased * 24).toFixed(1)}px ${(24 + eased * 36).toFixed(1)}px -6px rgba(0, 0, 0, ${(0.34 + eased * 0.34).toFixed(3)}), 0 0 ${shadowSpread}px rgba(var(--pri-rgb), ${(eased * 0.22).toFixed(3)})`;
      return;
    }

    if (activeCardFx === "book") {
      // Left-hinged 3D hardcover page flip
      card.style.transformOrigin = "0% 50%";
      const rotY = (signed * 42).toFixed(2);
      const skewY = (-signed * 3.5).toFixed(2);
      const shiftX = (-eased * 18).toFixed(2);
      const scale = (1 - eased * 0.05).toFixed(4);
      card.style.transform = `translate3d(${shiftX}px, 0, ${(-eased * 48).toFixed(1)}px) rotateY(${rotY}deg) skewY(${skewY}deg) scale(${scale})`;
      card.style.opacity = (1 - eased * 0.32).toFixed(3);
      card.style.setProperty("--peel-bg", `linear-gradient(90deg, rgba(0,0,0,0.52) 0%, rgba(255,255,255,0.12) 48%, rgba(255,255,255,0) 75%)`);
      card.style.setProperty("--peel-sheen", (eased * 0.72).toFixed(3));
      card.style.boxShadow = `${(eased * 22).toFixed(1)}px ${(10 + eased * 18).toFixed(1)}px ${(26 + eased * 32).toFixed(1)}px -8px rgba(0, 0, 0, ${(0.32 + eased * 0.34).toFixed(3)})`;
      return;
    }

    if (activeCardFx === "origami") {
      // Alternating printed-card fan & twist
      const dir = idx % 2 === 0 ? 1 : -1;
      card.style.transformOrigin = dir > 0 ? "15% 15%" : "85% 15%";
      const rotZ = (dir * signed * 7.5).toFixed(2);
      const rotX = (-signed * 22).toFixed(2);
      const shiftY = (signed * 28).toFixed(2);
      const scale = (1 - eased * 0.08).toFixed(4);
      card.style.transform = `translate3d(${(dir * eased * 16).toFixed(1)}px, ${shiftY}px, ${(-eased * 30).toFixed(1)}px) rotateX(${rotX}deg) rotateZ(${rotZ}deg) scale(${scale})`;
      card.style.opacity = (1 - eased * 0.28).toFixed(3);
      card.style.setProperty("--peel-dir", dir > 0 ? "145deg" : "215deg");
      card.style.setProperty("--peel-sheen", (eased * 0.55).toFixed(3));
      card.style.boxShadow = `0 ${(10 + eased * 22).toFixed(1)}px ${(24 + eased * 34).toFixed(1)}px -6px rgba(0, 0, 0, ${(0.32 + eased * 0.32).toFixed(3)})`;
      return;
    }

    if (activeCardFx === "curtain") {
      // Center vertical split curtain reveal
      const insetY = (eased * 36).toFixed(2);
      const poly = `inset(${insetY}% 0% ${insetY}% 0% round 14px)`;
      card.style.clipPath = poly;
      card.style.webkitClipPath = poly;
      card.style.transformOrigin = "50% 50%";
      const scale = (1 + eased * 0.05).toFixed(4);
      card.style.transform = `translate3d(0, ${(signed * 14).toFixed(1)}px, 0) scale(${scale})`;
      card.style.opacity = (1 - eased * 0.25).toFixed(3);
      card.style.setProperty("--peel-bg", `linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(255,255,255,0.08) 50%, rgba(0,0,0,0.45) 100%)`);
      card.style.setProperty("--peel-sheen", (eased * 0.65).toFixed(3));
      card.style.boxShadow = `0 14px 36px -8px rgba(0, 0, 0, ${(0.3 + eased * 0.25).toFixed(3)})`;
      return;
    }

    if (activeCardFx === "float") {
      // Clean Apple-style Z-depth emergence
      card.style.transformOrigin = "50% 50%";
      const scale = (1 - eased * 0.11).toFixed(4);
      const shiftY = (signed * 38).toFixed(2);
      card.style.transform = `translate3d(0, ${shiftY}px, ${(-eased * 140).toFixed(1)}px) scale(${scale})`;
      card.style.opacity = (1 - eased * 0.38).toFixed(3);
      card.style.setProperty("--peel-sheen", "0");
      card.style.boxShadow = `0 ${(12 + eased * 30).toFixed(1)}px ${(28 + eased * 44).toFixed(1)}px -10px rgba(0, 0, 0, ${(0.35 + eased * 0.3).toFixed(3)}), 0 0 ${shadowSpread}px rgba(var(--pri-rgb), ${(eased * 0.18).toFixed(3)})`;
      return;
    }

    if (activeCardFx === "wave") {
      // Sweeping diagonal wave glide
      const dir = idx % 2 === 0 ? 1 : -1;
      card.style.transformOrigin = "50% 50%";
      const shiftX = (dir * signed * 34).toFixed(2);
      const shiftY = (signed * 22).toFixed(2);
      const rotY = (-dir * signed * 18).toFixed(2);
      const scale = (1 - eased * 0.045).toFixed(4);
      card.style.transform = `translate3d(${shiftX}px, ${shiftY}px, ${(-eased * 26).toFixed(1)}px) rotateY(${rotY}deg) scale(${scale})`;
      card.style.opacity = (1 - eased * 0.28).toFixed(3);
      card.style.setProperty("--peel-dir", dir > 0 ? "115deg" : "245deg");
      card.style.setProperty("--peel-sheen", (eased * 0.5).toFixed(3));
      card.style.boxShadow = `${(dir * eased * 18).toFixed(1)}px ${(10 + eased * 20).toFixed(1)}px ${(24 + eased * 34).toFixed(1)}px -6px rgba(0, 0, 0, ${(0.32 + eased * 0.3).toFixed(3)})`;
      return;
    }

    // Default: "peel" — original full-edge 3D paper curl
    card.style.transformOrigin = peel >= 0 ? "50% 0%" : "50% 100%";
    const rotX = (-signed * 36).toFixed(2);
    const liftY = (signed * 20).toFixed(2);
    const depthZ = (-eased * 42).toFixed(2);
    const scale = (1 - eased * 0.035).toFixed(4);
    card.style.transform = `translate3d(0, ${liftY}px, ${depthZ}px) rotateX(${rotX}deg) scale(${scale})`;
    card.style.opacity = (1 - eased * 0.28).toFixed(3);
    card.style.setProperty("--peel-amt", eased.toFixed(3));
    card.style.setProperty("--peel-dir", peel >= 0 ? "180deg" : "0deg");
    card.style.setProperty("--peel-sheen", (eased * 0.65).toFixed(3));
    card.style.boxShadow = `0 ${(10 + eased * 24).toFixed(1)}px ${(24 + eased * 36).toFixed(1)}px -${(8 - eased * 2).toFixed(1)}px rgba(0, 0, 0, ${(0.32 + eased * 0.36).toFixed(3)}), 0 0 ${shadowSpread}px rgba(var(--pri-rgb), ${(eased * 0.14).toFixed(3)})`;
  }

  function initPeelCards() {
    if (reduced || !grid) return;
    const cards = Array.from(grid.querySelectorAll(".proj-card-peel"));
    if (!cards.length) return;

    const update = () => {
      const vh = window.innerHeight || 900;
      const enterStart = vh * 1.02;
      const enterEnd = vh * 0.42;
      const exitStart = vh * 0.50;

      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        const rect = card.getBoundingClientRect();
        if (rect.top > vh + 120 || rect.bottom < -120) continue;

        const exitEnd = -rect.height * 0.15;
        let peel = 0;
        if (rect.top > enterEnd) {
          const t = (rect.top - enterEnd) / Math.max(1, enterStart - enterEnd);
          peel = Math.max(0, Math.min(1, t));
        } else if (rect.bottom < exitStart) {
          const t = (exitStart - rect.bottom) / Math.max(1, exitStart - exitEnd);
          peel = -Math.max(0, Math.min(1, t));
        }

        const absP = Math.abs(peel);
        const eased = absP * absP * (3 - 2 * absP);
        const signed = peel < 0 ? -eased : eased;
        applyCardFxStyle(card, i, peel, eased, signed);
      }
    };

    window.__kevinRefreshCardFx = update;
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        update();
      });
    };

    if (window.__kevinPeelCleanup) window.__kevinPeelCleanup();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    window.__kevinPeelCleanup = () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
    update();
  }

  function setupFxPicker() {
    const toggle = document.getElementById("fx-toggle");
    const menu = document.getElementById("fx-menu");
    const label = document.getElementById("fx-current-label");
    if (!toggle || !menu) return;
    const opts = Array.from(menu.querySelectorAll("[data-fx]"));

    const syncUI = () => {
      if (label) label.textContent = FX_LABELS[activeCardFx] || "Edge Peel";
      opts.forEach((b) => {
        const on = b.getAttribute("data-fx") === activeCardFx;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-checked", on ? "true" : "false");
      });
    };

    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = menu.hidden;
      menu.hidden = !willOpen;
      toggle.setAttribute("aria-expanded", willOpen ? "true" : "false");
    });

    opts.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const fx = btn.getAttribute("data-fx");
        if (!fx || !FX_LABELS[fx]) return;
        activeCardFx = fx;
        try {
          localStorage.setItem("di_card_fx", fx);
        } catch (err) {}
        syncUI();
        menu.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
        if (window.__kevinRefreshCardFx) window.__kevinRefreshCardFx();
        if (typeof showToast === "function") showToast(`FX: ${FX_LABELS[fx]}`);
      });
    });

    document.addEventListener("click", () => {
      if (!menu.hidden) {
        menu.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
      }
    });

    syncUI();
  }
  setupFxPicker();

  let cardObserver = null;
  function observeCards() {
    const cards = document.querySelectorAll(".proj-card");
    if (!("IntersectionObserver" in window) || reduced) {
      cards.forEach((c) => c.classList.add("is-inview"));
      return;
    }
    if (cardObserver) cardObserver.disconnect();
    cardObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-inview", entry.isIntersecting);
      });
    }, { threshold: 0.12, rootMargin: "-2% 0px -3% 0px" });
    cards.forEach((c) => {
      if (!c.classList.contains("proj-card-peel")) {
        cardObserver.observe(c);
      } else {
        c.classList.add("is-inview");
      }
    });
    initPeelCards();
  }

  function renderProjects() {
    if (!grid) return;
    const filtered = gridProjects.filter((p) => {
      if (activeStack) return (p.stackKeys || []).includes(activeStack);
      return activeFilter === "all" || p.category === activeFilter;
    });
    if (countLabel) {
      countLabel.textContent = activeStack
        ? `Showing ${filtered.length} matching "${activeStack}"`
        : `Showing ${filtered.length} of ${gridProjects.length} remaining systems`;
    }
    grid.innerHTML = filtered
      .map(
        (p, i) => `
      <article class="proj-card spot-card proj-card-peel" data-project-id="${p.id}" tabindex="0" role="button" aria-label="View details for ${p.title}">
        <div class="proj-peel-sheen" aria-hidden="true"></div>
        <div class="proj-media">
          ${getMediaMarkup(p)}
          <span class="proj-badge mono">${p.lang}</span>
          ${p.visibility === "private" ? `<span class="proj-vis mono">Private Arch</span>` : ""}
        </div>
        <div class="proj-body">
          <div class="proj-meta mono"><span>${p.subtitle}</span></div>
          <h3 class="proj-title">${p.title}</h3>
          <p class="proj-desc">${p.summary}</p>
          <div class="proj-tags mono">${p.tags.slice(0, 4).map((t) => `<span>${t}</span>`).join("")}</div>
          <div class="proj-foot">
            <span class="proj-more mono">Open dossier →</span>
            ${p.links[0] ? `<a class="proj-ext mono" href="${p.links[0].url}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">${p.links[0].label === "GitHub Repo" ? "Repo ↗" : p.links[0].label + " ↗"}</a>` : `<span class="proj-ext is-muted mono">Internal</span>`}
          </div>
        </div>
      </article>`
      )
      .join("");
    observeCards();
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeStack = null;
      activeFilter = btn.getAttribute("data-filter") || "all";
      filterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      stackFilterBtns.forEach((b) => b.classList.remove("is-active"));
      renderProjects();
    });
  });

  stackFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const stack = btn.getAttribute("data-stack-filter");
      if (activeStack === stack) {
        activeStack = null;
        btn.classList.remove("is-active");
        activeFilter = "all";
        filterBtns.forEach((b) => b.classList.toggle("is-active", b.getAttribute("data-filter") === "all"));
      } else {
        activeStack = stack;
        stackFilterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        filterBtns.forEach((b) => b.classList.remove("is-active"));
      }
      renderProjects();
      const target = document.getElementById("projects");
      if (target) target.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    });
  });

  /* ------------------------------------------------------------------------
     8. Slide-Over System Dossier Drawer
     ------------------------------------------------------------------------ */
  const drawer = document.getElementById("project-drawer");
  const drawerBackdrop = document.getElementById("drawer-backdrop");
  const drawerClose = document.getElementById("drawer-close");
  const drawerContent = document.getElementById("drawer-content");
  let lastFocused = null;

  function openDrawer(projectId) {
    const p = projects.find((item) => item.id === projectId);
    if (!p || !drawer || !drawerContent) return;
    lastFocused = document.activeElement;
    const linksHtml = p.links.length
      ? p.links.map((l) => `<a class="btn ${l.primary ? "btn-primary" : "btn-ghost"}" href="${l.url}" target="_blank" rel="noopener noreferrer">${l.label} ↗</a>`).join("")
      : `<span class="drawer-priv-note mono">Private repository — high-level architecture summary shown for public portfolio.</span>`;

    drawerContent.innerHTML = `
      <div class="drawer-media">${getMediaMarkup(p)}<span class="proj-badge mono">${p.lang}</span></div>
      <div class="drawer-head">
        <div class="drawer-eyebrow mono">${p.categoryLabel}${p.visibility === "private" ? " · PRIVATE ARCHITECTURE" : " · OPEN SOURCE"}</div>
        <h2 id="drawer-title">${p.title}</h2>
        <p class="drawer-sub">${p.subtitle}</p>
      </div>
      <div class="drawer-section" style="animation-delay:60ms"><h4 class="mono">OVERVIEW</h4><p>${p.summary}</p></div>
      <div class="drawer-section" style="animation-delay:120ms"><h4 class="mono">ARCHITECTURE</h4><p>${p.architecture}</p></div>
      <div class="drawer-section" style="animation-delay:180ms"><h4 class="mono">KEY HIGHLIGHTS</h4><ul class="drawer-list">${p.highlights.map((h) => `<li>${h}</li>`).join("")}</ul></div>
      <div class="drawer-section" style="animation-delay:240ms"><h4 class="mono">TECH STACK</h4><div class="proj-tags mono">${p.tags.map((t) => `<span>${t}</span>`).join("")}</div></div>
      <div class="drawer-actions">${linksHtml}</div>`;

    drawer.hidden = false;
    drawerBackdrop.hidden = false;
    document.body.classList.add("drawer-open");
    requestAnimationFrame(() => {
      drawer.classList.add("is-open");
      drawerBackdrop.classList.add("is-open");
      if (drawerClose) drawerClose.focus();
    });
  }

  function closeDrawer() {
    if (!drawer || drawer.hidden) return;
    drawer.classList.remove("is-open");
    drawerBackdrop.classList.remove("is-open");
    document.body.classList.remove("drawer-open");
    setTimeout(() => {
      drawer.hidden = true;
      drawerBackdrop.hidden = true;
      if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
    }, 320);
  }

  if (grid) {
    grid.addEventListener("click", (ev) => {
      const card = ev.target.closest("[data-project-id]");
      if (card) openDrawer(card.getAttribute("data-project-id"));
    });
    grid.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        const card = ev.target.closest("[data-project-id]");
        if (card) { ev.preventDefault(); openDrawer(card.getAttribute("data-project-id")); }
      }
    });
  }
  if (drawerClose) drawerClose.addEventListener("click", closeDrawer);
  if (drawerBackdrop) drawerBackdrop.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") closeDrawer(); });

  /* ------------------------------------------------------------------------
     9. Interactive Mini-CLI Terminal
     ------------------------------------------------------------------------ */
  const cliOut = document.getElementById("cli-output");
  const cliForm = document.getElementById("cli-form");
  const cliInput = document.getElementById("cli-input");
  const CLI_COMMANDS = {
    help: () => "Commands: whoami | projects | stack | edu | theme | contact | cv | clear",
    whoami: () => "Bora Vamsi Reddy — Embedded, Linux SocketCAN & Android Engineer (Hyderabad). Silicon-to-screen systems with deterministic timing & privacy-first craft.",
    projects: () => projects.map((p, i) => `${String(i + 1).padStart(2, "0")}. ${p.title} [${p.lang}]`).join("\n"),
    stack: () => "RTL/MCU: C, ARM7 LPC2148, Assembly, Verilog HDL, Vivado, I2C/SPI\nSystems: Linux SocketCAN, Python, FastAPI, WebSockets, PWA\nMobile: Kotlin, Jetpack Compose, Room, Hilt, OpenGL ES, NFC, ML Kit",
    edu: () => "B.Tech ECE — NSRIT (2022–2025, 8.42 CGPA)\nDiploma ECE — Govt. Chodavaram (2019–2022, 8.0 CGPA)\nVector India Institute, Hyderabad (Jun 2025 – Jan 2026)",
    theme: () => { if (themeBtn) themeBtn.click(); return "Toggled theme."; },
    contact: () => "Email: vamsireddy2534@gmail.com\nGitHub: github.com/VamsiReddyBora\nLinkedIn: linkedin.com/in/bora-vamsi-reddy",
    cv: () => { const a = document.createElement("a"); a.href = "Vamsi_CV.pdf"; a.download = "Vamsi_CV.pdf"; a.click(); return "Downloading Vamsi_CV.pdf ..."; },
  };
  function runCli(raw) {
    if (!cliOut) return;
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    if (cmd === "clear") { cliOut.innerHTML = `<div class="cli-line cli-muted">Cleared. Type 'help'.</div>`; return; }
    const l1 = document.createElement("div"); l1.className = "cli-line cli-prompt-echo"; l1.textContent = `$ ${cmd}`;
    const l2 = document.createElement("div"); l2.className = "cli-line cli-reply"; l2.textContent = CLI_COMMANDS[cmd] ? CLI_COMMANDS[cmd]() : `Unknown '${cmd}'. Try 'help'.`;
    cliOut.append(l1, l2);
    cliOut.scrollTop = cliOut.scrollHeight;
  }
  if (cliForm && cliInput) cliForm.addEventListener("submit", (ev) => { ev.preventDefault(); runCli(cliInput.value); cliInput.value = ""; });
  document.querySelectorAll("[data-cli-run]").forEach((c) => c.addEventListener("click", () => runCli(c.getAttribute("data-cli-run") || "")));

  /* ------------------------------------------------------------------------
     10. Live 3D Tilt (via CSS Vars), Spotlight & Magnetic Buttons (No Cursor Halo)
     ------------------------------------------------------------------------ */
  if (finePointer && !reduced) {
    let lastCard = null;
    let pendingEv = null;
    let moveRaf = 0;

    const resetCard = (card) => {
      if (!card) return;
      card.classList.remove("is-tilting");
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
      card.style.setProperty("--ty", "0px");
    };

    const flushPointer = () => {
      moveRaf = 0;
      const ev = pendingEv;
      if (!ev) return;
      pendingEv = null;

      const card = ev.target && ev.target.closest ? ev.target.closest(".spot-card") : null;
      if (lastCard && lastCard !== card) {
        resetCard(lastCard);
        lastCard = null;
      }
      if (card) {
        lastCard = card;
        const r = card.getBoundingClientRect();
        const px = ev.clientX - r.left;
        const py = ev.clientY - r.top;
        card.style.setProperty("--mx", `${px.toFixed(0)}px`);
        card.style.setProperty("--my", `${py.toFixed(0)}px`);
      }

      // Magnetic button pull
      const btn = ev.target && ev.target.closest ? ev.target.closest(".btn") : null;
      document.querySelectorAll(".btn[data-mag]").forEach((b) => { if (b !== btn) { b.style.transform = ""; b.removeAttribute("data-mag"); } });
      if (btn) {
        const r = btn.getBoundingClientRect();
        const mx = (ev.clientX - (r.left + r.width / 2)) * 0.14;
        const my = (ev.clientY - (r.top + r.height / 2)) * 0.18;
        btn.setAttribute("data-mag", "1");
        btn.style.transform = `translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0)`;
      }
    };

    document.addEventListener("pointermove", (ev) => {
      pendingEv = ev;
      if (!moveRaf) moveRaf = requestAnimationFrame(flushPointer);
    }, { passive: true });

    document.addEventListener("pointerleave", () => {
      resetCard(lastCard);
      lastCard = null;
      document.querySelectorAll(".btn[data-mag]").forEach((b) => { b.style.transform = ""; b.removeAttribute("data-mag"); });
    });
  }

  /* ------------------------------------------------------------------------
     11. Copy Email, Contact Form, Mobile Menu, Progress Bar, IST Clock
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy") || "";
      try { await navigator.clipboard.writeText(value); }
      catch { const ta = document.createElement("textarea"); ta.value = value; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); }
      showToast(`Copied ${value}`);
    });
  });

  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const email = (document.getElementById("cf-email")?.value || "").trim();
      const message = (document.getElementById("cf-message")?.value || "").trim();
      window.location.href = `mailto:vamsireddy2534@gmail.com?subject=${encodeURIComponent(`Portfolio inquiry from ${email || "visitor"}`)}&body=${encodeURIComponent(`${message}\n\n— Reply to: ${email}`)}`;
      showToast("Opening mail client…");
    });
  }

  const progBar = document.getElementById("scroll-progress");
  if (progBar) {
    let pRaf = 0;
    const upd = () => {
      pRaf = 0;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progBar.style.transform = `scaleX(${Math.min(1, Math.max(0, window.scrollY / max)).toFixed(4)})`;
    };
    window.addEventListener("scroll", () => { if (!pRaf) pRaf = requestAnimationFrame(upd); }, { passive: true });
    upd();
  }

  /* ------------------------------------------------------------------------
     12. Fluid Sliding Pill Navigation (hover, click-lock, scrollspy, resize)
     ------------------------------------------------------------------------ */
  const navPill = document.getElementById("nav-pill");
  const navThumb = document.getElementById("nav-thumb");
  const navItems = navPill ? Array.from(navPill.querySelectorAll("a[data-nav]")) : [];
  const spySections = ["projects", "architecture", "about", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean)
    .sort((a, b) => a.offsetTop - b.offsetTop);

  let activeId = "top";
  let hoveredItem = null;
  let clickLockTimer = 0;
  let clickLocked = false;

  function placeThumb(target) {
    if (!navThumb || !target) return;
    navThumb.style.width = `${target.offsetWidth}px`;
    navThumb.style.transform = `translate3d(${target.offsetLeft}px, 0, 0)`;
    navThumb.classList.add("is-ready");
  }

  function syncTextColors(litItem) {
    navItems.forEach((a) => {
      const isAct = a.getAttribute("data-nav") === activeId;
      a.classList.toggle("is-active", isAct);
      a.classList.toggle("is-lit", a === litItem);
      a.classList.toggle("is-dim", isAct && litItem && a !== litItem);
    });
  }

  function setActive(id) {
    activeId = id;
    const item = navItems.find((a) => a.getAttribute("data-nav") === id) || navItems[0];
    if (!hoveredItem) {
      syncTextColors(item);
      placeThumb(item);
    }
  }

  navItems.forEach((a) => {
    a.addEventListener("mouseenter", () => {
      hoveredItem = a;
      syncTextColors(a);
      placeThumb(a);
    });
    a.addEventListener("click", () => {
      const targetId = a.getAttribute("data-nav") || "top";
      hoveredItem = null;
      clickLocked = true;
      clearTimeout(clickLockTimer);
      setActive(targetId);
      // Let smooth scroll settle straight to destination without fluttering intermediate tabs
      clickLockTimer = setTimeout(() => {
        clickLocked = false;
        updateNavOnScroll();
      }, 750);
    });
  });

  if (navPill) {
    navPill.addEventListener("mouseleave", () => {
      hoveredItem = null;
      setActive(activeId);
    });
  }

  window.addEventListener("resize", () => {
    const target = hoveredItem || navItems.find((a) => a.getAttribute("data-nav") === activeId) || navItems[0];
    placeThumb(target);
  }, { passive: true });

  const navWrap = document.querySelector(".nav-wrap");
  let lastScrollY = window.scrollY;
  const SCROLL_HIDE_DELTA = 6;

  function updateNavOnScroll() {
    const y = Math.max(0, window.scrollY);
    if (navPill) navPill.classList.toggle("is-scrolled", y > 24);

    if (navWrap) {
      const dy = y - lastScrollY;
      if (y <= 80 || clickLocked || (navPill && navPill.matches(":focus-within"))) {
        navWrap.classList.remove("is-hidden");
      } else if (dy >= SCROLL_HIDE_DELTA) {
        navWrap.classList.add("is-hidden");
      } else if (dy <= -SCROLL_HIDE_DELTA) {
        navWrap.classList.remove("is-hidden");
      }
      if (Math.abs(dy) >= SCROLL_HIDE_DELTA || y <= 80) lastScrollY = y;
    }

    if (clickLocked) return;
    let current = "top";
    const marker = y + window.innerHeight * 0.36;
    for (const sec of spySections) {
      if (sec.offsetTop <= marker) current = sec.id;
    }
    if (current !== activeId) setActive(current);
  }

  window.addEventListener("scroll", updateNavOnScroll, { passive: true });
  requestAnimationFrame(() => setActive("top"));
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      const target = hoveredItem || navItems.find((a) => a.getAttribute("data-nav") === activeId) || navItems[0];
      placeThumb(target);
    });
  }

  function initMotion() {
    // Bidirectional reveal observer for Bento, About, and Contact cards
    const reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && !reduced) {
      const revIo = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("is-inview", entry.isIntersecting);
        });
      }, { threshold: 0.10, rootMargin: "-2% 0px -4% 0px" });
      reveals.forEach((el) => revIo.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add("is-inview"));
    }

    if (reduced) return;

    if (finePointer && typeof window.Lenis === "function") {
      try {
        const lenis = new window.Lenis({ duration: 1.0, smoothWheel: true });
        window.__diLenis = lenis;
        if (window.gsap && window.ScrollTrigger) {
          lenis.on("scroll", window.ScrollTrigger.update);
          window.gsap.ticker.add((time) => lenis.raf(time * 1000));
          window.gsap.ticker.lagSmoothing(0);
        } else {
          const loop = (t) => { lenis.raf(t); requestAnimationFrame(loop); };
          requestAnimationFrame(loop);
        }
      } catch {}
    }

    // Scroll-scrubbed reversible depth parallax on Hero portrait card (desktop side-by-side only)
    if (window.gsap && window.ScrollTrigger && window.innerWidth >= 1040) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      const portrait = document.querySelector(".hero-portrait-card");
      if (portrait) {
        window.gsap.to(portrait, {
          y: -38,
          ease: "none",
          scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    }
  }

  updateCounts();
  renderProjects();
  splitRevealHeadings();
  initMotion();
})();
