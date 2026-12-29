/* ==========================================================================
   Living Ambient Background — Original Floating Dots & Delicate Connecting Lines
   Smooth 60–144Hz Delta-Time Engine (Always Active, Zero DOM Reads in Loop)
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

  const TAU = Math.PI * 2;
  const LINK_DIST = 145;
  const LINK_DIST_SQ = LINK_DIST * LINK_DIST;
  const MOUSE_DIST = 150;
  const MOUSE_DIST_SQ = MOUSE_DIST * MOUSE_DIST;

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

    let cr = 59, cg = 130, cb = 246;
    let baseAlpha = 0.34;
    let lineAlpha = 0.14;

    function syncPalette() {
      const root = document.documentElement;
      const accent = root.getAttribute("data-accent") || "blue";
      const isLight = root.getAttribute("data-theme") === "light";
      const rgb = ACCENT_RGB[accent] || ACCENT_RGB.blue;
      cr = rgb[0];
      cg = rgb[1];
      cb = rgb[2];
      baseAlpha = isLight ? 0.24 : 0.34;
      lineAlpha = isLight ? 0.09 : 0.145;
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

    const count = Math.min(38, Math.max(22, Math.floor((w * h) / 36000)));
    const nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.36,
      vy: (Math.random() - 0.5) * 0.36,
      r: 1.4 + Math.random() * 1.8,
      phase: Math.random() * TAU,
    }));

    let lastTime = performance.now();

    function frame(now) {
      const elapsed = now - lastTime;
      lastTime = now;

      if (!document.hidden) {
        const dt = Math.min(2.2, Math.max(0.2, elapsed / 16.667));
        ctx.clearRect(0, 0, w, h);

        const rgbPrefix = `rgba(${cr},${cg},${cb},`;

        for (let i = 0; i < count; i++) {
          const n = nodes[i];
          n.x += n.vx * dt;
          n.y += n.vy * dt;

          if (n.x < -30) n.x = w + 30;
          else if (n.x > w + 30) n.x = -30;
          if (n.y < -30) n.y = h + 30;
          else if (n.y > h + 30) n.y = -30;

          const dxm = n.x - mouse.x;
          const dym = n.y - mouse.y;
          const dmSq = dxm * dxm + dym * dym;
          if (dmSq > 1 && dmSq < MOUSE_DIST_SQ) {
            const dm = Math.sqrt(dmSq);
            const push = (1 - dm / MOUSE_DIST) * 0.35 * dt;
            n.x += (dxm / dm) * push;
            n.y += (dym / dm) * push;
          }

          const pulse = 0.72 + 0.28 * Math.sin(now * 0.0015 + n.phase);
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r, 0, TAU);
          ctx.fillStyle = rgbPrefix + (baseAlpha * pulse).toFixed(3) + ")";
          ctx.fill();
        }

        ctx.lineWidth = 1;
        for (let i = 0; i < count; i++) {
          const n = nodes[i];
          for (let j = i + 1; j < count; j++) {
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
