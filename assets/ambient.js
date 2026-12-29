/* ==========================================================================
   Living Ambient Background — Drifting Aurora Orbs + Crystal Lattice Canvas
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
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, dpr = 1;
    const mouse = { x: -9999, y: -9999 };

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener(
      "pointermove",
      (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      },
      { passive: true }
    );

    const count = Math.min(38, Math.max(20, Math.floor((window.innerWidth * window.innerHeight) / 36000)));
    const nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.34,
      vy: (Math.random() - 0.5) * 0.34,
      r: 1.3 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
    }));

    function frame(t) {
      if (!document.hidden) {
        ctx.clearRect(0, 0, w, h);
        const accent = document.documentElement.getAttribute("data-accent") || "blue";
        const isLight = document.documentElement.getAttribute("data-theme") === "light";
        const [cr, cg, cb] = ACCENT_RGB[accent] || ACCENT_RGB.blue;
        const baseAlpha = isLight ? 0.22 : 0.32;
        const lineAlpha = isLight ? 0.085 : 0.13;

        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          n.x += n.vx;
          n.y += n.vy;

          // Gentle wrap around edges
          if (n.x < -30) n.x = w + 30;
          if (n.x > w + 30) n.x = -30;
          if (n.y < -30) n.y = h + 30;
          if (n.y > h + 30) n.y = -30;

          // Subtle interactive push/glow near cursor
          const dxm = n.x - mouse.x;
          const dym = n.y - mouse.y;
          const dm = Math.hypot(dxm, dym);
          if (dm > 0 && dm < 150) {
            const push = (1 - dm / 150) * 0.35;
            n.x += (dxm / dm) * push;
            n.y += (dym / dm) * push;
          }

          const pulse = 0.72 + 0.28 * Math.sin(t * 0.0014 + n.phase);
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${(baseAlpha * pulse).toFixed(3)})`;
          ctx.fill();

          // Delicate crystal lattice bonds between nearby nodes
          for (let j = i + 1; j < nodes.length; j++) {
            const m = nodes[j];
            const dx = n.x - m.x;
            const dy = n.y - m.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 145) {
              const a = (1 - dist / 145) * lineAlpha;
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(m.x, m.y);
              ctx.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, ${a.toFixed(3)})`;
              ctx.lineWidth = 1;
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
