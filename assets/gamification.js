/* ==========================================================================
   Shared Multi-User Profile, XP, Level-Up, Rewards & Mastery Analytics Engine
   ========================================================================== */
(function () {
  "use strict";

  const STORAGE_KEY = "tuke_zim_zap_hub_v1";

  const AVATARS = ["👨‍🔬", "⚡", "🧲", "💎", "❄️", "🚀", "🦊", "🤖", "👑", "🔥", "🧪", "🦉"];

  const RANKS = [
    { minLv: 1, title: "Kremenný Nováčik", icon: "🪨" },
    { minLv: 3, title: "Bronzový Technik", icon: "🥉" },
    { minLv: 6, title: "Medený Vodič (Cu-OFHC)", icon: "⚡" },
    { minLv: 9, title: "Feritový Špecialista", icon: "🧲" },
    { minLv: 13, title: "Kremíkový Inžinier", icon: "💎" },
    { minLv: 17, title: "Supravodič (0 Ω)", icon: "❄️" },
    { minLv: 22, title: "Majster Materiálov FEI", icon: "🌟" },
  ];

  const SHOP_THEMES = [
    { id: "blue", name: "FEI Elektrická Modrá", color: "#3b82f6", cost: 0 },
    { id: "cyan", name: "Supravodivý Azúr (4,2 K)", color: "#06b6d4", cost: 35 },
    { id: "emerald", name: "Smaragdový Laminát FR-4", color: "#10b981", cost: 45 },
    { id: "purple", name: "Plazmový Výboj", color: "#a855f7", cost: 55 },
    { id: "gold", name: "Zlatý Mikrodrôt (Au 5N)", color: "#f59e0b", cost: 75 },
    { id: "ruby", name: "Rubínový Laser", color: "#f43f5e", cost: 90 },
  ];

  const ACHIEVEMENTS = [
    { id: "first_blood", icon: "⚡", title: "Prvý výboj", desc: "Odpovedz správne na prvú otázku", reward: 10 },
    { id: "combo_10", icon: "🔥", title: "Reťazová reakcia", desc: "Dosiahni 10x combo správnych odpovedí v rade", reward: 20 },
    { id: "combo_25", icon: "☄️", title: "Supravodivý tok", desc: "Dosiahni 25x combo bez jedinej chyby", reward: 50 },
    { id: "inf_30", icon: "♾️", title: "Vytrvalec", desc: "Získaj aspoň 30 bodov v jednom Infinite Rune", reward: 30 },
    { id: "inf_75", icon: "🌌", title: "Nekonečný Monokryštál", desc: "Získaj aspoň 75 bodov v jednom Infinite Rune", reward: 75 },
    { id: "exam40_pass", icon: "🎓", title: "Skúška vo vrecku", desc: "Úspešne sprav 40-otázkový test (aspoň 51 % / známka E)", reward: 40 },
    { id: "exam40_ace", icon: "👑", title: "Áčkar z PC1", desc: "Získaj známku A (≥ 91 %) v 40-otázkovom teste", reward: 100 },
    { id: "perfect_quiz", icon: "🎯", title: "Bezchybný Izolant", desc: "Dokonči kvíz (min. 10 otázok) na 100 %", reward: 25 },
    { id: "speed_demon", icon: "🚀", title: "Balistický Elektrón", desc: "Kvíz (min. 10 ot.) s ≥ 80 % a priemerom pod 7 s/otázku", reward: 30 },
    { id: "flash_25", icon: "🃏", title: "Kartičkový Učeň", desc: "Prejdi 25 flashcards kartičiek", reward: 20 },
    { id: "flash_100", icon: "🧠", title: "Pamäť FeRAM", desc: "Prejdi 100 flashcards kartičiek", reward: 50 },
    { id: "master_50", icon: "🔬", title: "Polovičný Inžinier", desc: "Ovládni 50 rôznych otázok zo ZIM", reward: 40 },
    { id: "master_120", icon: "🏅", title: "Znalec Tém 1–12", desc: "Ovládni 120 rôznych otázok zo ZIM", reward: 80 },
    { id: "master_all", icon: "💎", title: "Absolútna Nula Chýb", desc: "Ovládni všetkých 177 teoretických otázok ZIM", reward: 150 },
    { id: "streak_3", icon: "📅", title: "3-dňový Streak", desc: "Trénuj 3 dni po sebe", reward: 30 },
    { id: "level_10", icon: "🌟", title: "10. Energetický Pás", desc: "Dosiahni Level 10", reward: 60 },
  ];

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function makeDailyQuests(dateStr) {
    return {
      date: dateStr,
      quests: [
        { id: "q_correct", label: "Odpovedz správne na 20 otázok", goal: 20, progress: 0, xp: 45, crystals: 15, done: false },
        { id: "q_flash", label: "Prejdi 12 Flashcards kartičiek", goal: 12, progress: 0, xp: 35, crystals: 15, done: false },
        { id: "q_combo", label: "Dosiahni 8x combo v kvíze / Infinite Run", goal: 8, progress: 0, xp: 50, crystals: 20, done: false },
      ],
    };
  }

  function createFreshUser(name, avatar = "👨‍🔬") {
    const id = "u_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
    return {
      id,
      name: (name || "Študent").trim().slice(0, 24) || "Študent",
      avatar,
      createdAt: todayStr(),
      xp: 0,
      crystals: 20,
      jokers: 3,
      boostUntil: 0,
      streakDays: 0,
      lastStudyDate: "",
      equippedTheme: "blue",
      unlockedThemes: ["blue"],
      soundOn: true,
      achievements: {},
      daily: makeDailyQuests(todayStr()),
      zim: {
        items: {}, // qid -> { ok, fail, streak, lastOk, totalMs }
        history: [],
        bestInfinite: 0,
        bestCombo: 0,
        flashcardsReviewed: 0,
        exams40Completed: 0,
      },
      zap: {
        items: {},
        history: [],
        bestInfinite: 0,
        bestCombo: 0,
        flashcardsReviewed: 0,
      },
    };
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.users) && parsed.users.length > 0) {
          const u0 = parsed.users[0];
          const isLegacyAutoDefault =
            !parsed.onboarded &&
            parsed.users.length === 1 &&
            u0.name === "Dávid" &&
            (u0.xp || 0) === 0 &&
            Object.keys(u0.zim?.items || {}).length === 0 &&
            Object.keys(u0.zap?.items || {}).length === 0;
          if (isLegacyAutoDefault) {
            const reset = {
              colorMode: parsed.colorMode || "dark",
              onboarded: false,
              activeUserId: null,
              users: [],
            };
            saveStore(reset);
            return reset;
          }
          parsed.onboarded = true;
          return parsed;
        }
      }
    } catch (_) {}
    const initial = {
      colorMode: "dark",
      onboarded: false,
      activeUserId: null,
      users: [],
    };
    saveStore(initial);
    return initial;
  }

  function saveStore(store) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (_) {}
  }

  const STORE = loadStore();
  const GUEST_PLACEHOLDER = createFreshUser("—", "⚡");

  function getActiveUser() {
    if (!STORE.users.length) {
      return GUEST_PLACEHOLDER;
    }
    let u = STORE.users.find((x) => x.id === STORE.activeUserId);
    if (!u) {
      u = STORE.users[0];
      STORE.activeUserId = u.id;
      saveStore(STORE);
    }
    // Ensure daily quests refresh
    const t = todayStr();
    if (!u.daily || u.daily.date !== t) {
      u.daily = makeDailyQuests(t);
      saveStore(STORE);
    }
    if (!u.zim) u.zim = { items: {}, history: [], bestInfinite: 0, bestCombo: 0, flashcardsReviewed: 0, exams40Completed: 0 };
    if (!u.zap) u.zap = { items: {}, history: [], bestInfinite: 0, bestCombo: 0, flashcardsReviewed: 0 };
    if (typeof u.jokers !== "number") u.jokers = 2;
    if (!Array.isArray(u.unlockedThemes)) u.unlockedThemes = ["blue"];
    return u;
  }

  /* -------------------- LEVELING MATH -------------------- */
  function xpForNextLevel(level) {
    return 100 + (level - 1) * 45;
  }

  function getLevelInfo(totalXp) {
    let xp = Math.max(0, Math.floor(totalXp || 0));
    let level = 1;
    while (xp >= xpForNextLevel(level)) {
      xp -= xpForNextLevel(level);
      level += 1;
    }
    const needed = xpForNextLevel(level);
    const pct = Math.min(100, Math.round((xp / needed) * 100));
    let rank = RANKS[0];
    for (const r of RANKS) {
      if (level >= r.minLv) rank = r;
    }
    return {
      level,
      currentXp: xp,
      neededXp: needed,
      pct,
      rankTitle: rank.title,
      rankIcon: rank.icon,
    };
  }

  function getTukeGrade(pct) {
    if (pct >= 91) return { grade: "A", label: "Výborne (A)", color: "var(--success)" };
    if (pct >= 81) return { grade: "B", label: "Veľmi dobre (B)", color: "var(--success)" };
    if (pct >= 71) return { grade: "C", label: "Dobre (C)", color: "var(--primary)" };
    if (pct >= 61) return { grade: "D", label: "Uspokojivo (D)", color: "var(--warning)" };
    if (pct >= 51) return { grade: "E", label: "Dostatočne (E)", color: "var(--warning)" };
    return { grade: "FX", label: "Nedostatočne (FX)", color: "var(--danger)" };
  }

  /* -------------------- AUDIO SYNTH CHIMES -------------------- */
  let audioCtx = null;
  function playSound(kind) {
    const u = getActiveUser();
    if (!u.soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const notes =
        kind === "ok"
          ? [523.25, 659.25]
          : kind === "bad"
          ? [220, 174.6]
          : kind === "levelup"
          ? [523.25, 659.25, 783.99, 1046.5]
          : [587.33, 880];
      notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = kind === "bad" ? "sawtooth" : "triangle";
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.08, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.22);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.24);
      });
    } catch (_) {}
  }

  /* -------------------- TOASTS & LEVEL-UP CELEBRATION -------------------- */
  function ensureToastStack() {
    let st = document.getElementById("globalToastStack");
    if (!st) {
      st = document.createElement("div");
      st.id = "globalToastStack";
      st.className = "toast-stack";
      document.body.appendChild(st);
    }
    return st;
  }

  function showToast(html, duration = 3000) {
    const stack = ensureToastStack();
    const el = document.createElement("div");
    el.className = "toast-item";
    el.innerHTML = html;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.25s ease";
      setTimeout(() => el.remove(), 260);
    }, duration);
  }

  function showLevelUpModal(newInfo) {
    playSound("levelup");
    let modal = document.getElementById("levelUpModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "levelUpModal";
      modal.className = "modal-backdrop";
      document.body.appendChild(modal);
    }
    modal.classList.remove("hidden");
    modal.innerHTML = `
      <div class="modal-box" style="max-width:440px;text-align:center">
        <div style="font-size:54px;margin-bottom:6px">🎉 ${newInfo.rankIcon}</div>
        <div class="lvl-badge" style="font-size:13px;padding:5px 14px;display:inline-block;margin-bottom:10px">
          LEVEL UP! • LEVEL ${newInfo.level}
        </div>
        <h2 style="font-size:23px;margin-bottom:6px">${newInfo.rankTitle}</h2>
        <p class="muted-sm" style="font-size:14px;margin-bottom:16px">
          Postúpil si na vyššiu energetickú hladinu! Za postup získavaš odmenu:
        </p>
        <div style="display:flex;justify-content:center;gap:12px;margin-bottom:20px">
          <span class="hud-chip" style="border-color:var(--primary);color:var(--primary)">+25 💎 Kryštálov</span>
          <span class="hud-chip" style="border-color:var(--warning);color:var(--warning)">+1 🃏 Žolík 50:50</span>
        </div>
        <button class="btn btn-primary" style="width:100%" id="closeLvlModalBtn">Pokračovať v jazde 🚀</button>
      </div>
    `;
    document.getElementById("closeLvlModalBtn").onclick = () => modal.classList.add("hidden");
  }

  /* -------------------- XP, STREAK, QUESTS & ACHIEVEMENTS -------------------- */
  function touchDailyStreak(u) {
    const t = todayStr();
    if (u.lastStudyDate === t) return;
    if (u.lastStudyDate) {
      const prev = new Date(u.lastStudyDate + "T00:00:00");
      const curr = new Date(t + "T00:00:00");
      const diffDays = Math.round((curr - prev) / 86400000);
      u.streakDays = diffDays === 1 ? (u.streakDays || 0) + 1 : 1;
    } else {
      u.streakDays = 1;
    }
    u.lastStudyDate = t;
    if (u.streakDays >= 3) unlockAchievement("streak_3");
  }

  function isBoostActive(u) {
    return (u.boostUntil || 0) > Date.now();
  }

  function awardXp(baseAmount, reason = "") {
    const u = getActiveUser();
    touchDailyStreak(u);
    const mult = isBoostActive(u) ? 2 : 1;
    const gained = Math.round(baseAmount * mult);
    if (gained <= 0) return 0;

    const beforeLv = getLevelInfo(u.xp).level;
    u.xp += gained;
    const afterInfo = getLevelInfo(u.xp);

    if (afterInfo.level > beforeLv) {
      const diff = afterInfo.level - beforeLv;
      u.crystals += 25 * diff;
      u.jokers += 1 * diff;
      showLevelUpModal(afterInfo);
      if (afterInfo.level >= 10) unlockAchievement("level_10");
    } else if (reason) {
      showToast(`✨ +${gained} XP ${mult > 1 ? "(2x BOOST)" : ""} <span class="muted-sm">• ${reason}</span>`, 1900);
    }

    saveStore(STORE);
    return gained;
  }

  function progressQuest(questId, amount = 1, isMaxCheck = false) {
    const u = getActiveUser();
    const q = u.daily.quests.find((x) => x.id === questId);
    if (!q || q.done) return;
    if (isMaxCheck) {
      q.progress = Math.max(q.progress, amount);
    } else {
      q.progress += amount;
    }
    if (q.progress >= q.goal) {
      q.progress = q.goal;
      q.done = true;
      u.crystals += q.crystals;
      showToast(`🎯 Denná výzva splnená: ${q.label} (+${q.crystals} 💎)`, 3400);
      awardXp(q.xp, "Denná výzva");
    }
    saveStore(STORE);
  }

  function unlockAchievement(achId) {
    const u = getActiveUser();
    if (u.achievements[achId]) return false;
    const def = ACHIEVEMENTS.find((a) => a.id === achId);
    if (!def) return false;
    u.achievements[achId] = Date.now();
    u.crystals += def.reward;
    saveStore(STORE);
    playSound("ach");
    showToast(`🏆 Odomknutý odznak: ${def.icon} ${def.title} (+${def.reward} 💎)`, 3800);
    return true;
  }

  function checkMasteryAchievements() {
    const u = getActiveUser();
    const masteredCount = Object.values(u.zim.items).filter((m) => m.lastOk && m.ok > 0).length;
    if (masteredCount >= 50) unlockAchievement("master_50");
    if (masteredCount >= 120) unlockAchievement("master_120");
    if (window.ZIM_DATA && masteredCount >= window.ZIM_DATA.questions.length) {
      unlockAchievement("master_all");
    }
  }

  /**
   * Zaznamená odpoveď používateľa na konkrétnu otázku (ZIM alebo ZAP)
   */
  function recordQuestionAttempt(subject, qid, isCorrect, timeMs = 0, currentCombo = 0) {
    const u = getActiveUser();
    touchDailyStreak(u);
    const bucket = subject === "zap" ? u.zap : u.zim;
    const rec = bucket.items[qid] || { ok: 0, fail: 0, streak: 0, lastOk: false, totalMs: 0 };

    if (isCorrect) {
      rec.ok += 1;
      rec.streak += 1;
      rec.lastOk = true;
      unlockAchievement("first_blood");
      progressQuest("q_correct", 1, false);
    } else {
      rec.fail += 1;
      rec.streak = 0;
      rec.lastOk = false;
    }
    if (timeMs > 0 && timeMs < 120000) {
      rec.totalMs = (rec.totalMs || 0) + timeMs;
    }
    bucket.items[qid] = rec;

    if (currentCombo > (bucket.bestCombo || 0)) {
      bucket.bestCombo = currentCombo;
    }
    if (currentCombo > 0) {
      progressQuest("q_combo", currentCombo, true);
    }
    if (currentCombo >= 10) unlockAchievement("combo_10");
    if (currentCombo >= 25) unlockAchievement("combo_25");

    saveStore(STORE);
    if (subject === "zim") checkMasteryAchievements();
  }

  /* -------------------- THEME & APPEARANCE -------------------- */
  function applyAppearance() {
    const u = getActiveUser();
    document.documentElement.setAttribute("data-theme", STORE.colorMode || "dark");
    document.documentElement.setAttribute("data-accent", u.equippedTheme || "blue");
  }

  function toggleColorMode() {
    STORE.colorMode = STORE.colorMode === "dark" ? "light" : "dark";
    saveStore(STORE);
    applyAppearance();
    return STORE.colorMode;
  }

  /* -------------------- FORMATTING & KATEX -------------------- */
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderTex(tex, displayMode = false) {
    try {
      if (window.katex) {
        return window.katex.renderToString(String(tex ?? ""), {
          throwOnError: false,
          displayMode: Boolean(displayMode),
          strict: false,
        });
      }
    } catch (_) {}
    return `<code>${escapeHtml(tex)}</code>`;
  }

  function renderRichText(text) {
    const src = String(text ?? "");
    const blockParts = src.split(/(```[\s\S]*?```)/g);
    return blockParts
      .map((part) => {
        if (part.startsWith("```") && part.endsWith("```")) {
          const inner = part.replace(/^```[^\n]*\n?/, "").replace(/```$/, "");
          return `<pre class="md-code"><code>${escapeHtml(inner)}</code></pre>`;
        }
        const inlineParts = part.split(/(`[^`\n]+`)/g);
        return inlineParts
          .map((seg) => {
            if (seg.startsWith("`") && seg.endsWith("`") && seg.length >= 2) {
              return `<code class="md-inline">${escapeHtml(seg.slice(1, -1))}</code>`;
            }
            const mathParts = seg.split(/(\$[^$\n]+\$)/g);
            return mathParts
              .map((mseg) => {
                if (mseg.startsWith("$") && mseg.endsWith("$") && mseg.length >= 3) {
                  return renderTex(mseg.slice(1, -1), false);
                }
                let html = escapeHtml(mseg);
                html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
                html = html.replace(/\n/g, "<br>");
                return html;
              })
              .join("");
          })
          .join("");
      })
      .join("");
  }

  /* -------------------- CLIENT-SIDE ZAP OPEN EVALUATOR -------------------- */
  function normalizeText(text) {
    let s = String(text || "").toLowerCase();
    s = s.replace(/[−–—]/g, "-").replace(/(?<=\d),(?=\d)/g, ".");
    s = s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
    s = s.replace(/[^a-z0-9α-ω\-.]+/g, " ");
    return s.trim().replace(/\s+/g, " ");
  }

  function tokenMatches(alt, token) {
    if (alt === token) return true;
    if (alt.length <= 2 || token.length <= 2) return false;
    if (alt.length >= 3 && token.length > alt.length && token.startsWith(alt)) return true;
    if (token.length >= 3 && alt.length > token.length && alt.startsWith(token)) return true;
    let n = 0;
    const lim = Math.min(alt.length, token.length);
    while (n < lim && alt[n] === token[n]) n++;
    return n >= Math.max(4, lim - 3);
  }

  function phraseMatches(altNorm, userTokens) {
    const altTokens = altNorm.split(" ").filter(Boolean);
    if (!altTokens.length) return false;
    if (altTokens.length === 1) return userTokens.some((t) => tokenMatches(altTokens[0], t));
    const need = altTokens.length;
    for (let st = 0; st <= userTokens.length - need; st++) {
      let ok = true;
      for (let j = 0; j < need; j++) {
        if (!tokenMatches(altTokens[j], userTokens[st + j])) {
          ok = false;
          break;
        }
      }
      if (ok) return true;
    }
    return false;
  }

  function evaluateOpenQuestion(q, answer) {
    const userNorm = normalizeText(answer);
    const userTokens = userNorm ? userNorm.split(" ") : [];
    const userCompact = userNorm.replace(/\s+/g, "");

    const acc = q.acc || [];
    if (userCompact) {
      for (const item of acc) {
        if (normalizeText(item).replace(/\s+/g, "") === userCompact) {
          return { correct: true, exact: true, matched: 0, total: 0, missing: [] };
        }
      }
      if (normalizeText(q.a_text || "").replace(/\s+/g, "") === userCompact) {
        return { correct: true, exact: true, matched: 0, total: 0, missing: [] };
      }
    }

    const groups = q.kw || [];
    let matched = 0;
    const missing = [];
    for (const grp of groups) {
      const arr = Array.isArray(grp) ? grp : [grp];
      const label = arr[0];
      let hit = false;
      for (const alt of arr) {
        const an = normalizeText(alt);
        if (an && phraseMatches(an, userTokens)) {
          hit = true;
          break;
        }
      }
      if (hit) matched++;
      else missing.push(label);
    }
    const total = groups.length;
    const score = total ? matched / total : 0;
    const threshold = typeof q.t === "number" ? q.t : 0.6;
    return {
      correct: Boolean(total && score >= threshold - 1e-9),
      exact: false,
      matched,
      total,
      missing,
    };
  }

  /* -------------------- MANDATORY FIRST-VISIT NAME ONBOARDING -------------------- */
  function ensureOnboarded(onReady) {
    if (STORE.onboarded && STORE.users.length > 0) {
      return true;
    }
    document.body.classList.add("is-onboarding");
    let modal = document.getElementById("onboardingModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "onboardingModal";
      modal.className = "modal-backdrop";
      document.body.appendChild(modal);
    }
    const ico = window.Icon ? window.Icon("sparkles", 24) : "⚡";
    const arr = window.Icon ? window.Icon("arrowRight", 18) : "→";

    modal.classList.remove("hidden");
    modal.innerHTML = `
      <div class="modal-box" style="max-width:420px;text-align:center;padding:32px 28px">
        <div class="brand-mark" style="width:52px;height:52px;border-radius:16px;margin:0 auto 16px">
          ${ico}
        </div>
        <h2 style="font-size:21px;font-weight:800;letter-spacing:-0.02em;margin-bottom:6px">Nastav si svoje meno</h2>
        <p class="muted-sm" style="font-size:13.5px;margin-bottom:22px">
          Zadaj meno alebo prezývku, pod ktorou sa ti bude ukladať level, odmeny a progress.
        </p>
        <input
          type="text"
          id="onboardNameInput"
          class="inp-text"
          style="width:100%;font-size:15px;padding:13px 15px;text-align:center;font-weight:600;margin-bottom:14px"
          placeholder="Tvoje meno alebo prezývka..."
          maxlength="24"
          autocomplete="off"
        />
        <button class="btn btn-primary btn-cta-lg" id="onboardStartBtn" disabled>
          <span>Pokračovať</span>
          ${arr}
        </button>
      </div>
    `;

    const inp = document.getElementById("onboardNameInput");
    const btn = document.getElementById("onboardStartBtn");

    function submit() {
      const val = inp.value.trim();
      if (!val) return;
      const nu = createFreshUser(val, "⚡");
      STORE.users = [nu];
      STORE.activeUserId = nu.id;
      STORE.onboarded = true;
      saveStore(STORE);
      document.body.classList.remove("is-onboarding");
      modal.remove();
      applyAppearance();
      if (onReady) onReady();
    }

    inp.oninput = () => {
      btn.disabled = inp.value.trim().length === 0;
    };
    inp.onkeydown = (e) => {
      if (e.key === "Enter" && inp.value.trim().length > 0) {
        e.preventDefault();
        submit();
      }
    };
    btn.onclick = submit;
    setTimeout(() => inp.focus(), 40);
    return false;
  }

  /* -------------------- USER PROFILE SWITCHER MODAL -------------------- */
  function openProfileModal(onChanged) {
    if (!STORE.onboarded || !STORE.users.length) {
      ensureOnboarded(onChanged);
      return;
    }
    let modal = document.getElementById("profileManagerModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "profileManagerModal";
      modal.className = "modal-backdrop";
      document.body.appendChild(modal);
    }
    let chosenAvatar = AVATARS[0];

    function draw() {
      const active = getActiveUser();
      modal.classList.remove("hidden");
      modal.innerHTML = `
        <div class="modal-box">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
            <div>
              <h3 style="font-size:18px">👥 Používateľské profily na tejto stránke</h3>
              <p class="muted-sm">Každý používateľ má vlastný level, odznaky a detailný záznam čo mu ide a čo nie.</p>
            </div>
            <button class="icon-btn" id="closeProfModal">✕</button>
          </div>

          <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:18px">
            ${STORE.users
              .map((u) => {
                const info = getLevelInfo(u.xp);
                const zimKnown = Object.values(u.zim?.items || {}).filter((m) => m.lastOk && m.ok > 0).length;
                const isAct = u.id === active.id;
                return `
                  <div class="quest-row" style="padding:10px 14px;${
                    isAct ? "border-color:var(--primary);background:var(--primary-soft)" : ""
                  }">
                    <div style="display:flex;align-items:center;gap:11px">
                      <span style="font-size:24px">${u.avatar}</span>
                      <div>
                        <div style="font-weight:800;font-size:14.5px">
                          ${escapeHtml(u.name)} ${isAct ? '<span class="lvl-badge" style="margin-left:6px">Aktívny</span>' : ""}
                        </div>
                        <div class="muted-sm">Level ${info.level} (${info.rankTitle}) • ${u.xp} XP • ZIM zvládnuté: ${zimKnown}</div>
                      </div>
                    </div>
                    <div style="display:flex;gap:6px">
                      ${
                        isAct
                          ? `<button class="btn btn-secondary btn-sm" data-renameuser="${u.id}">Premenovať</button>`
                          : `<button class="btn btn-primary btn-sm" data-switchuser="${u.id}">Prepnúť</button>`
                      }
                      ${
                        STORE.users.length > 1
                          ? `<button class="btn btn-ghost btn-sm" data-deluser="${u.id}" title="Zmazať profil">🗑️</button>`
                          : ""
                      }
                    </div>
                  </div>
                `;
              })
              .join("")}
          </div>

          <div style="padding:14px;border-radius:14px;background:var(--bg-surface-2);border:1px solid var(--border);margin-bottom:16px">
            <div style="font-weight:700;font-size:13.5px;margin-bottom:8px">➕ Vytvoriť nový profil</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px" id="avatarPickerRow">
              ${AVATARS.map(
                (av) =>
                  `<button class="icon-btn" data-pickav="${av}" style="${
                    av === chosenAvatar ? "border-color:var(--primary);background:var(--primary-soft)" : ""
                  }">${av}</button>`
              ).join("")}
            </div>
            <div style="display:flex;gap:8px">
              <input type="text" id="newProfileName" class="inp-text" style="flex:1" placeholder="Meno alebo prezývka (napr. Marek)..." maxlength="24" />
              <button class="btn btn-primary" id="btnCreateUser">Vytvoriť profil</button>
            </div>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
            <div style="display:flex;gap:8px">
              <button class="btn btn-secondary btn-sm" id="btnExportProf">⬇️ Exportovať môj profil (JSON)</button>
              <label class="btn btn-secondary btn-sm" style="cursor:pointer">
                ⬆️ Importovať profil
                <input type="file" id="inpImportProf" accept=".json" style="display:none" />
              </label>
            </div>
            <label class="ctrl-label" style="cursor:pointer">
              <input type="checkbox" id="chkSoundToggle" ${active.soundOn ? "checked" : ""} />
              🔊 Zvukové efekty
            </label>
          </div>
        </div>
      `;

      document.getElementById("closeProfModal").onclick = () => modal.classList.add("hidden");
      modal.onclick = (e) => {
        if (e.target === modal) modal.classList.add("hidden");
      };

      modal.querySelectorAll("[data-pickav]").forEach((b) => {
        b.onclick = () => {
          chosenAvatar = b.dataset.pickav;
          draw();
        };
      });

      document.getElementById("btnCreateUser").onclick = () => {
        const name = document.getElementById("newProfileName").value.trim();
        if (!name) return;
        const nu = createFreshUser(name, chosenAvatar);
        STORE.users.push(nu);
        STORE.activeUserId = nu.id;
        saveStore(STORE);
        applyAppearance();
        draw();
        if (onChanged) onChanged();
      };

      modal.querySelectorAll("[data-renameuser]").forEach((b) => {
        b.onclick = () => {
          const target = STORE.users.find((x) => x.id === b.dataset.renameuser);
          if (!target) return;
          const next = prompt("Zadaj nové meno profilu:", target.name);
          if (!next || !next.trim()) return;
          target.name = next.trim().slice(0, 24);
          saveStore(STORE);
          draw();
          if (onChanged) onChanged();
        };
      });

      modal.querySelectorAll("[data-switchuser]").forEach((b) => {
        b.onclick = () => {
          STORE.activeUserId = b.dataset.switchuser;
          saveStore(STORE);
          applyAppearance();
          modal.classList.add("hidden");
          if (onChanged) onChanged();
        };
      });

      modal.querySelectorAll("[data-deluser]").forEach((b) => {
        b.onclick = () => {
          const uid = b.dataset.deluser;
          const target = STORE.users.find((x) => x.id === uid);
          if (!target || STORE.users.length <= 1) return;
          if (!confirm(`Naozaj zmazať profil "${target.name}" a všetok jeho progres?`)) return;
          STORE.users = STORE.users.filter((x) => x.id !== uid);
          if (STORE.activeUserId === uid) STORE.activeUserId = STORE.users[0].id;
          saveStore(STORE);
          applyAppearance();
          draw();
          if (onChanged) onChanged();
        };
      });

      document.getElementById("chkSoundToggle").onchange = (e) => {
        const u = getActiveUser();
        u.soundOn = e.target.checked;
        saveStore(STORE);
      };

      document.getElementById("btnExportProf").onclick = () => {
        const u = getActiveUser();
        const blob = new Blob([JSON.stringify(u, null, 2)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `profil_${u.name.replace(/\s+/g, "_")}.json`;
        a.click();
      };

      document.getElementById("inpImportProf").onchange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const imported = JSON.parse(String(reader.result));
            if (!imported || !imported.name || typeof imported.xp !== "number") {
              alert("Neplatný súbor profilu.");
              return;
            }
            imported.id = "u_" + Date.now().toString(36);
            STORE.users.push(imported);
            STORE.activeUserId = imported.id;
            saveStore(STORE);
            applyAppearance();
            draw();
            if (onChanged) onChanged();
            showToast(`✅ Profil "${escapeHtml(imported.name)}" bol úspešne importovaný!`);
          } catch (_) {
            alert("Súbor sa nepodarilo načítať.");
          }
        };
        reader.readAsText(file);
      };
    }

    draw();
  }

  window.StudyHub = {
    STORE,
    SHOP_THEMES,
    ACHIEVEMENTS,
    saveStore: () => saveStore(STORE),
    getActiveUser,
    getLevelInfo,
    getTukeGrade,
    awardXp,
    progressQuest,
    unlockAchievement,
    recordQuestionAttempt,
    isBoostActive,
    playSound,
    showToast,
    applyAppearance,
    toggleColorMode,
    ensureOnboarded,
    openProfileModal,
    escapeHtml,
    renderTex,
    renderRichText,
    evaluateOpenQuestion,
  };
})();
