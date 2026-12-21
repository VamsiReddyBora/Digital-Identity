/* ==========================================================================
   Digital-Identity v3 · Dual-Theme 3D Orbital Core & Signal Field
   - Pure zero-dependency Canvas 3D projection (0 KB external weight, 60-90fps)
   - Live Dark ("Obsidian Signal": Cyan + Amber) / Light ("Titanium": Cobalt + Amber)
   - Counter-rotating icosahedron + inner octahedron + dual orbital rings + nodes
   - DPR capped at 1.5 · Pointer inertia · IntersectionObserver offscreen pause
   ========================================================================== */
(() => {
  "use strict";

  const canvas = document.getElementById("hero-3d-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const isLight = () => document.documentElement.getAttribute("data-theme") === "light";

  // Golden-ratio icosahedron
  const t = (1 + Math.sqrt(5)) / 2;
  const rawVerts = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ].map(([x, y, z]) => {
    const l = Math.hypot(x, y, z);
    return { x: x / l, y: y / l, z: z / l };
  });

  const edges = [];
  for (let i = 0; i < rawVerts.length; i++) {
    for (let j = i + 1; j < rawVerts.length; j++) {
      const a = rawVerts[i];
      const b = rawVerts[j];
      if (Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < 1.15) edges.push([i, j]);
    }
  }

  // Inner octahedron
  const innerVerts = [
    { x: 0.5, y: 0, z: 0 }, { x: -0.5, y: 0, z: 0 },
    { x: 0, y: 0.5, z: 0 }, { x: 0, y: -0.5, z: 0 },
    { x: 0, y: 0, z: 0.5 }, { x: 0, y: 0, z: -0.5 },
  ];
  const innerEdges = [
    [0, 2], [0, 3], [0, 4], [0, 5],
    [1, 2], [1, 3], [1, 4], [1, 5],
    [2, 4], [4, 3], [3, 5], [5, 2],
  ];

  // Dual orbital telemetry rings
  const makeRing = (count, r, tiltY) =>
    Array.from({ length: count }, (_, i) => {
      const ang = (i / count) * Math.PI * 2;
      return { x: Math.cos(ang) * r, y: Math.sin(ang) * tiltY, z: Math.sin(ang) * r };
    });

  const ringA = makeRing(48, 1.48, 0.24);
  const ringB = makeRing(42, 1.72, -0.52);

  // Floating 3D star/signal dust around sculpture
  const dust = Array.from({ length: 34 }, () => {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 1.25 + Math.random() * 1.1;
    return {
      x: r * Math.sin(phi) * Math.cos(theta),
      y: r * Math.sin(phi) * Math.sin(theta),
      z: r * Math.cos(phi),
      s: 0.8 + Math.random() * 1.5,
      cyan: Math.random() > 0.45,
    };
  });

  let w = 0;
  let h = 0;
  let radius = 180;
  let cx = 0;
  let cy = 0;
  let inView = true;
  let rafId = 0;

  let rotX = 0.3;
  let rotY = 0.5;
  let pointerX = 0;
  let pointerY = 0;
  let scrollShift = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = rect.width;
    h = rect.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (w >= 980) {
      cx = w * 0.72;
      cy = h * 0.48;
      radius = Math.min(w * 0.22, h * 0.36, 290);
    } else {
      cx = w * 0.5;
      cy = h * 0.44;
      radius = Math.min(w * 0.38, 180);
    }
  }

  function project(v, ax, ay, scale) {
    const cosY = Math.cos(ay), sinY = Math.sin(ay);
    const cosX = Math.cos(ax), sinX = Math.sin(ax);
    const x1 = v.x * cosY - v.z * sinY;
    const z1 = v.x * sinY + v.z * cosY;
    const y2 = v.y * cosX - z1 * sinX;
    const z2 = v.y * sinX + z1 * cosX;
    const fov = 3.2;
    const p = fov / (fov + z2);
    return { x: cx + x1 * scale * p, y: cy + scrollShift + y2 * scale * p, z: z2, p };
  }

  function renderFrame(timeSec) {
    ctx.clearRect(0, 0, w, h);
    const light = isLight();

    // Dual-energy color palette
    const pri = light ? "37, 99, 235" : "56, 189, 248";   // cobalt / electric cyan
    const sec = light ? "217, 119, 6" : "245, 158, 11";   // amber gold
    const neutral = light ? "15, 23, 42" : "241, 245, 249";

    // Ambient dual radial bloom (no CSS blur!)
    const g1 = ctx.createRadialGradient(cx, cy + scrollShift, radius * 0.05, cx, cy + scrollShift, radius * 1.85);
    g1.addColorStop(0, `rgba(${pri}, ${light ? 0.14 : 0.16})`);
    g1.addColorStop(0.45, `rgba(${sec}, ${light ? 0.06 : 0.08})`);
    g1.addColorStop(1, `rgba(${pri}, 0)`);
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const ax = rotX + Math.sin(timeSec * 0.42) * 0.08;
    const ay = rotY + timeSec * 0.18;

    // 1. Dust particles
    for (let i = 0; i < dust.length; i++) {
      const d = dust[i];
      const pt = project(d, ax * 0.35, ay * 0.42, radius);
      const alpha = (pt.z < 0.2 ? 0.65 : 0.22) * (light ? 0.72 : 1);
      ctx.beginPath();
      ctx.fillStyle = `rgba(${d.cyan ? pri : sec}, ${alpha})`;
      ctx.arc(pt.x, pt.y, d.s * pt.p, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Dual orbital rings
    const drawRing = (pts, rax, ray, rgb, alpha, pulseSpeed) => {
      const pr = pts.map((p) => project(p, rax, ray, radius));
      ctx.beginPath();
      ctx.strokeStyle = `rgba(${rgb}, ${alpha})`;
      ctx.lineWidth = 1;
      for (let i = 0; i < pr.length; i++) {
        const a = pr[i];
        const b = pr[(i + 1) % pr.length];
        if (a.z < 0.9 && b.z < 0.9) {
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
        }
      }
      ctx.stroke();

      const idx = Math.floor((timeSec * pulseSpeed) % pr.length);
      const node = pr[idx];
      ctx.beginPath();
      ctx.fillStyle = `rgba(${rgb}, 0.95)`;
      ctx.arc(node.x, node.y, 3.3 * node.p, 0, Math.PI * 2);
      ctx.fill();
    };

    drawRing(ringA, ax * 0.45 + 0.48, -ay * 0.75, pri, light ? 0.24 : 0.26, 7);
    drawRing(ringB, -ax * 0.35 - 0.35, ay * 0.55, sec, light ? 0.22 : 0.20, 5.2);

    // 3. Inner octahedron core (amber)
    const innerP = innerVerts.map((v) => project(v, -ax * 1.25, -ay * 1.45, radius));
    ctx.beginPath();
    ctx.strokeStyle = `rgba(${sec}, ${light ? 0.45 : 0.42})`;
    ctx.lineWidth = 1.15;
    for (let i = 0; i < innerEdges.length; i++) {
      const [ia, ib] = innerEdges[i];
      ctx.moveTo(innerP[ia].x, innerP[ia].y);
      ctx.lineTo(innerP[ib].x, innerP[ib].y);
    }
    ctx.stroke();

    // 4. Outer icosahedron split depth (back neutral, front cyan)
    const proj = rawVerts.map((v) => project(v, ax, ay, radius));
    ctx.beginPath();
    ctx.strokeStyle = `rgba(${neutral}, ${light ? 0.14 : 0.10})`;
    ctx.lineWidth = 0.9;
    for (let i = 0; i < edges.length; i++) {
      const [ia, ib] = edges[i];
      if ((proj[ia].z + proj[ib].z) * 0.5 >= 0.05) {
        ctx.moveTo(proj[ia].x, proj[ia].y);
        ctx.lineTo(proj[ib].x, proj[ib].y);
      }
    }
    ctx.stroke();

    ctx.beginPath();
    ctx.strokeStyle = `rgba(${pri}, ${light ? 0.48 : 0.46})`;
    ctx.lineWidth = 1.25;
    for (let i = 0; i < edges.length; i++) {
      const [ia, ib] = edges[i];
      if ((proj[ia].z + proj[ib].z) * 0.5 < 0.05) {
        ctx.moveTo(proj[ia].x, proj[ia].y);
        ctx.lineTo(proj[ib].x, proj[ib].y);
      }
    }
    ctx.stroke();

    // 5. Crisp vertex nodes
    for (let i = 0; i < proj.length; i++) {
      const v = proj[i];
      const front = v.z < 0.12;
      ctx.beginPath();
      ctx.fillStyle = front ? `rgba(${i % 2 === 0 ? pri : sec}, 0.95)` : `rgba(${neutral}, ${light ? 0.30 : 0.22})`;
      ctx.arc(v.x, v.y, (front ? 3.0 : 1.5) * v.p, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  let lastTs = performance.now();
  function tick(ts) {
    if (!inView || document.hidden) {
      rafId = 0;
      return;
    }
    const dt = Math.min((ts - lastTs) / 1000, 0.05);
    lastTs = ts;
    const ease = 1 - Math.exp(-dt * 4.8);
    rotX += (0.3 + pointerY * 0.35 - rotX) * ease;
    rotY += (0.5 + pointerX * 0.5 - rotY) * ease;
    scrollShift += (Math.min(window.scrollY * 0.16, 120) - scrollShift) * ease;

    renderFrame(ts / 1000);
    rafId = requestAnimationFrame(tick);
  }

  function start() {
    if (reduced) {
      renderFrame(1.4);
      return;
    }
    if (!rafId && inView && !document.hidden) {
      lastTs = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  resize();
  let rt = 0;
  window.addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => { resize(); if (reduced) renderFrame(1.4); }, 100);
  }, { passive: true });

  if (finePointer && !reduced) {
    window.addEventListener("pointermove", (ev) => {
      pointerX = (ev.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (ev.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
  }

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      inView = entries[0] ? entries[0].isIntersecting : true;
      if (inView) start();
    }, { threshold: 0.01 });
    io.observe(canvas);
  }

  // Re-render immediately on theme switch even if reduced motion
  const mo = new MutationObserver(() => {
    if (reduced || !rafId) renderFrame(performance.now() / 1000);
  });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  document.addEventListener("visibilitychange", start);
  start();
})();
