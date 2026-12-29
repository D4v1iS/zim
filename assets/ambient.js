/* ==========================================================================
   Minimalist Floating Background — Pure Simple Shapes (Circles & Rounded Squares)
   Ultra-Smooth 60–144Hz Delta-Time Canvas (Zero Clutter, Zero Blur Shaders)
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
  const MOUSE_DIST = 160;
  const MOUSE_DIST_SQ = MOUSE_DIST * MOUSE_DIST;

  function drawRoundedSquare(ctx, half, radius) {
    const r = Math.min(radius, half);
    ctx.beginPath();
    ctx.moveTo(-half + r, -half);
    ctx.lineTo(half - r, -half);
    ctx.quadraticCurveTo(half, -half, half, -half + r);
    ctx.lineTo(half, half - r);
    ctx.quadraticCurveTo(half, half, half - r, half);
    ctx.lineTo(-half + r, half);
    ctx.quadraticCurveTo(-half, half, -half, half - r);
    ctx.lineTo(-half, -half + r);
    ctx.quadraticCurveTo(-half, -half, -half + r, -half);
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

    let pRgb = ACCENT_RGB.blue;
    let sRgb = SECONDARY_RGB.blue;
    let isLight = false;

    function syncPalette() {
      const root = document.documentElement;
      const accent = root.getAttribute("data-accent") || "blue";
      isLight = root.getAttribute("data-theme") === "light";
      pRgb = ACCENT_RGB[accent] || ACCENT_RGB.blue;
      sRgb = SECONDARY_RGB[accent] || SECONDARY_RGB.blue;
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

    // Only 3 super-clean simple forms: soft filled dots, thin rings, rounded squares
    const types = ["dot", "ring", "box"];
    const count = Math.min(20, Math.max(13, Math.floor((w * h) / 68000)));
    const items = Array.from({ length: count }, (_, idx) => {
      const kind = types[idx % types.length];
      const speed = 0.2 + Math.random() * 0.28;
      const dir = Math.random() * TAU;
      const size =
        kind === "dot"
          ? 3.5 + Math.random() * 4.5
          : kind === "ring"
          ? 14 + Math.random() * 24
          : 13 + Math.random() * 19;
      return {
        kind,
        x: Math.random() * w,
        y: Math.random() * h,
        vx: Math.cos(dir) * speed,
        vy: Math.sin(dir) * speed,
        size,
        rot: Math.random() * TAU,
        vRot: (Math.random() - 0.5) * 0.006,
        secondary: idx % 3 === 1,
        alpha: 0.16 + Math.random() * 0.14,
      };
    });

    let lastTime = performance.now();

    function frame(now) {
      const elapsed = now - lastTime;
      lastTime = now;

      if (!document.hidden) {
        const dt = Math.min(2.2, Math.max(0.2, elapsed / 16.667));
        ctx.clearRect(0, 0, w, h);

        for (let i = 0; i < count; i++) {
          const it = items[i];
          it.x += it.vx * dt;
          it.y += it.vy * dt;
          it.rot += it.vRot * dt;

          const pad = it.size + 28;
          if (it.x < -pad) it.x = w + pad;
          else if (it.x > w + pad) it.x = -pad;
          if (it.y < -pad) it.y = h + pad;
          else if (it.y > h + pad) it.y = -pad;

          const dxm = it.x - mouse.x;
          const dym = it.y - mouse.y;
          const dmSq = dxm * dxm + dym * dym;
          if (dmSq > 1 && dmSq < MOUSE_DIST_SQ) {
            const dm = Math.sqrt(dmSq);
            const push = (1 - dm / MOUSE_DIST) * 0.4 * dt;
            it.x += (dxm / dm) * push;
            it.y += (dym / dm) * push;
          }

          const c = it.secondary ? sRgb : pRgb;
          const a = isLight ? it.alpha * 0.85 : it.alpha;

          if (it.kind === "dot") {
            ctx.beginPath();
            ctx.arc(it.x, it.y, it.size, 0, TAU);
            ctx.fillStyle = `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${(a * 0.95).toFixed(3)})`;
            ctx.fill();
          } else if (it.kind === "ring") {
            ctx.beginPath();
            ctx.arc(it.x, it.y, it.size, 0, TAU);
            ctx.fillStyle = `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${(a * 0.14).toFixed(3)})`;
            ctx.strokeStyle = `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a.toFixed(3)})`;
            ctx.lineWidth = 1.3;
            ctx.fill();
            ctx.stroke();
          } else {
            ctx.save();
            ctx.translate(it.x, it.y);
            ctx.rotate(it.rot);
            drawRoundedSquare(ctx, it.size, it.size * 0.34);
            ctx.fillStyle = `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${(a * 0.14).toFixed(3)})`;
            ctx.strokeStyle = `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a.toFixed(3)})`;
            ctx.lineWidth = 1.3;
            ctx.fill();
            ctx.stroke();
            ctx.restore();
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
