/* ==========================================================================
   Smooth Animated Background — Floating Geometric Shapes, Orbitals & Lattice
   60–144Hz Delta-Time Engine (Zero Blur Shaders, Zero DOM Reads in Loop)
   ========================================================================== */
(function () {
  "use strict";

  const ACCENT_RGB = {
    blue: [59, 130, 246],
    cyan: [6, 182, 212],
    emerald: [16, 185, 129],
    purple: [139, 92, 246],
    gold: [245, 158, 11],
    ruby: [244, 63, 94],
  };

  const SECONDARY_RGB = {
    blue: [139, 92, 246],
    cyan: [59, 130, 246],
    emerald: [6, 182, 212],
    purple: [236, 72, 153],
    gold: [249, 115, 22],
    ruby: [168, 85, 247],
  };

  const TAU = Math.PI * 2;
  const LINK_DIST = 155;
  const LINK_DIST_SQ = LINK_DIST * LINK_DIST;
  const MOUSE_DIST = 170;
  const MOUSE_DIST_SQ = MOUSE_DIST * MOUSE_DIST;

  function drawPolygon(ctx, sides, radius) {
    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * TAU;
      const px = Math.cos(a) * radius;
      const py = Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function initAmbient() {
    if (document.getElementById("ambientStage")) return;

    const stage = document.createElement("div");
    stage.id = "ambientStage";
    stage.className = "ambient-stage";
    stage.innerHTML = `
      <div class="ambient-grid"></div>
      <div class="ambient-orb orb-1"></div>
      <div class="ambient-orb orb-2"></div>
      <div class="ambient-orb orb-3"></div>
      <canvas id="ambientCanvas" class="ambient-canvas"></canvas>
    `;
    document.body.prepend(stage);

    const canvas = document.getElementById("ambientCanvas");
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = 1;
    let resizeQueued = false;
    const mouse = { x: -9999, y: -9999 };

    // Cached colors (updated only when theme/accent attributes change)
    let pRgb = ACCENT_RGB.blue;
    let sRgb = SECONDARY_RGB.blue;
    let isLight = false;
    let coreFill = "";
    let haloFill = "";
    let lineAlpha = 0.22;

    function syncPalette() {
      const root = document.documentElement;
      const accent = root.getAttribute("data-accent") || "blue";
      isLight = root.getAttribute("data-theme") === "light";
      pRgb = ACCENT_RGB[accent] || ACCENT_RGB.blue;
      sRgb = SECONDARY_RGB[accent] || SECONDARY_RGB.blue;
      coreFill = `rgba(${pRgb[0]}, ${pRgb[1]}, ${pRgb[2]}, ${isLight ? 0.46 : 0.58})`;
      haloFill = `rgba(${pRgb[0]}, ${pRgb[1]}, ${pRgb[2]}, ${isLight ? 0.1 : 0.14})`;
      lineAlpha = isLight ? 0.17 : 0.23;
    }

    syncPalette();
    new MutationObserver(syncPalette).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-accent", "data-theme"],
    });

    function applySize() {
      resizeQueued = false;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    applySize();
    window.addEventListener(
      "resize",
      () => {
        if (!resizeQueued) {
          resizeQueued = true;
          requestAnimationFrame(applySize);
        }
      },
      { passive: true }
    );

    window.addEventListener(
      "pointermove",
      (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      },
      { passive: true }
    );
    window.addEventListener(
      "pointerleave",
      () => {
        mouse.x = -9999;
        mouse.y = -9999;
      },
      { passive: true }
    );

    // 1. Floating Geometric Elements (Hexagons, Atomic Orbitals, Diamonds, Crosses)
    const shapeTypes = ["hex", "orbital", "diamond", "triangle", "plus"];
    const shapeCount = Math.min(18, Math.max(11, Math.floor((w * h) / 78000)));
    const shapes = Array.from({ length: shapeCount }, (_, idx) => {
      const kind = shapeTypes[idx % shapeTypes.length];
      const speed = 0.24 + Math.random() * 0.34;
      const dir = Math.random() * TAU;
      return {
        kind,
        x: Math.random() * w,
        y: Math.random() * h,
        vx: Math.cos(dir) * speed,
        vy: Math.sin(dir) * speed,
        size: kind === "plus" ? 9 + Math.random() * 7 : 18 + Math.random() * 24,
        rot: Math.random() * TAU,
        vRot: (Math.random() - 0.5) * 0.012,
        orbitAngle: Math.random() * TAU,
        vOrbit: (Math.random() < 0.5 ? 1 : -1) * (0.014 + Math.random() * 0.014),
        secondary: idx % 3 === 1,
        alpha: 0.22 + Math.random() * 0.16,
      };
    });

    // 2. Floating Lattice Particles with Interactive Bonds
    const nodeCount = Math.min(28, Math.max(16, Math.floor((w * h) / 48000)));
    const nodes = Array.from({ length: nodeCount }, () => {
      const speed = 0.32 + Math.random() * 0.38;
      const dir = Math.random() * TAU;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: Math.cos(dir) * speed,
        vy: Math.sin(dir) * speed,
        r: 1.8 + Math.random() * 1.5,
      };
    });

    let lastTime = performance.now();

    function frame(now) {
      const elapsed = now - lastTime;
      lastTime = now;

      if (!document.hidden) {
        const dt = Math.min(2.2, Math.max(0.2, elapsed / 16.667));
        ctx.clearRect(0, 0, w, h);

        // --- A. Draw Drifting & Rotating Geometric Shapes ---
        for (let i = 0; i < shapeCount; i++) {
          const s = shapes[i];
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.rot += s.vRot * dt;
          s.orbitAngle += s.vOrbit * dt;

          const pad = s.size + 24;
          if (s.x < -pad) s.x = w + pad;
          else if (s.x > w + pad) s.x = -pad;
          if (s.y < -pad) s.y = h + pad;
          else if (s.y > h + pad) s.y = -pad;

          // Gentle interactive drift away from cursor
          const dxm = s.x - mouse.x;
          const dym = s.y - mouse.y;
          const dmSq = dxm * dxm + dym * dym;
          if (dmSq > 1 && dmSq < MOUSE_DIST_SQ) {
            const dm = Math.sqrt(dmSq);
            const push = (1 - dm / MOUSE_DIST) * 0.55 * dt;
            s.x += (dxm / dm) * push;
            s.y += (dym / dm) * push;
          }

          const c = s.secondary ? sRgb : pRgb;
          const strokeA = isLight ? s.alpha * 0.85 : s.alpha;
          const fillA = isLight ? strokeA * 0.11 : strokeA * 0.13;

          ctx.save();
          ctx.translate(s.x, s.y);
          ctx.rotate(s.rot);
          ctx.strokeStyle = `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${strokeA.toFixed(3)})`;
          ctx.fillStyle = `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${fillA.toFixed(3)})`;
          ctx.lineWidth = 1.35;

          if (s.kind === "hex") {
            drawPolygon(ctx, 6, s.size);
            ctx.fill();
            ctx.stroke();
          } else if (s.kind === "diamond") {
            drawPolygon(ctx, 4, s.size * 0.88);
            ctx.fill();
            ctx.stroke();
          } else if (s.kind === "triangle") {
            drawPolygon(ctx, 3, s.size * 0.86);
            ctx.fill();
            ctx.stroke();
          } else if (s.kind === "orbital") {
            // Outer orbital ring + central nucleus + orbiting electron dot
            ctx.beginPath();
            ctx.arc(0, 0, s.size, 0, TAU);
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(0, 0, 2.3, 0, TAU);
            ctx.fillStyle = `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${(strokeA * 1.15).toFixed(3)})`;
            ctx.fill();

            const ex = Math.cos(s.orbitAngle) * s.size;
            const ey = Math.sin(s.orbitAngle) * s.size;
            ctx.beginPath();
            ctx.arc(ex, ey, 2.8, 0, TAU);
            ctx.fill();
          } else {
            // Minimalist blueprint '+' mark
            const half = s.size;
            ctx.beginPath();
            ctx.moveTo(-half, 0);
            ctx.lineTo(half, 0);
            ctx.moveTo(0, -half);
            ctx.lineTo(0, half);
            ctx.stroke();
          }
          ctx.restore();
        }

        // --- B. Update & Batch-Draw Glowing Lattice Nodes (Halo + Core, Zero shadowBlur) ---
        ctx.beginPath();
        for (let i = 0; i < nodeCount; i++) {
          const n = nodes[i];
          n.x += n.vx * dt;
          n.y += n.vy * dt;

          if (n.x < -24) n.x = w + 24;
          else if (n.x > w + 24) n.x = -24;
          if (n.y < -24) n.y = h + 24;
          else if (n.y > h + 24) n.y = -24;

          const dxm = n.x - mouse.x;
          const dym = n.y - mouse.y;
          const dmSq = dxm * dxm + dym * dym;
          if (dmSq > 1 && dmSq < MOUSE_DIST_SQ) {
            const dm = Math.sqrt(dmSq);
            const push = (1 - dm / MOUSE_DIST) * 0.45 * dt;
            n.x += (dxm / dm) * push;
            n.y += (dym / dm) * push;
          }

          const hr = n.r * 3.1;
          ctx.moveTo(n.x + hr, n.y);
          ctx.arc(n.x, n.y, hr, 0, TAU);
        }
        ctx.fillStyle = haloFill;
        ctx.fill();

        ctx.beginPath();
        for (let i = 0; i < nodeCount; i++) {
          const n = nodes[i];
          ctx.moveTo(n.x + n.r, n.y);
          ctx.arc(n.x, n.y, n.r, 0, TAU);
        }
        ctx.fillStyle = coreFill;
        ctx.fill();

        // --- C. Connecting Crystal Bonds ---
        ctx.lineWidth = 1.05;
        const rgbPrefix = `rgba(${pRgb[0]},${pRgb[1]},${pRgb[2]},`;
        for (let i = 0; i < nodeCount; i++) {
          const n = nodes[i];
          for (let j = i + 1; j < nodeCount; j++) {
            const m = nodes[j];
            const dx = n.x - m.x;
            const dy = n.y - m.y;
            const dSq = dx * dx + dy * dy;
            if (dSq < LINK_DIST_SQ) {
              const a = (1 - Math.sqrt(dSq) / LINK_DIST) * lineAlpha;
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(m.x, m.y);
              ctx.strokeStyle = rgbPrefix + a.toFixed(3) + ")";
              ctx.stroke();
            }
          }
        }
      }
      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAmbient);
  } else {
    initAmbient();
  }
})();
