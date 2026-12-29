/* ==========================================================================
   ZIM — Modern Graphical Minimalist Study App (Topics 1–12 Only)
   Quiz (ABC + Timer + 40 Exam), 3D Flashcards, Infinite Run, XP & Progress
   ========================================================================== */
(function () {
  "use strict";

  const H = window.StudyHub;
  const DATA = window.ZIM_DATA;
  const I = window.Icon;
  const Ring = window.ProgressRing;

  const SHORT_TITLES = {
    zim_01: "Atóm & kryštály",
    zim_02: "Vodiče",
    zim_03: "Kovy & zliatiny",
    zim_04: "Supravodivosť",
    zim_05: "Magnetické mat.",
    zim_06: "Izolanty",
    zim_07: "Keramiky",
    zim_08: "Plošné spoje",
    zim_09: "Kvapaliny",
    zim_10: "Plyny",
    zim_11: "Polovodiče",
  };

  const STATE = {
    view: "home",
    selectedCats: new Set(),
    quizSource: "all", // 'all' | 'weak' | 'selected'
    quizCount: "40",   // '10' | '20' | '40' | 'all'
    timerMode: "countdown", // 'countdown' | 'stopwatch' | 'none'
    feedbackMode: "end",    // 'instant' | 'end'
    quiz: null,
    fcCat: "all",
    fcFilter: "all",
    fcPickerOpen: false,
    fcDeck: [],
    fcIndex: 0,
    fcFlipped: false,
    infConfigMode: "survival",
    infScope: "all", // 'all' | 'pick'
    infCat: "zim_01",
    infRun: null,
    cheatQuery: "",
    cheatSec: "all",
    timerId: null,
  };

  function shortTitle(cat) {
    return SHORT_TITLES[cat.id] || cat.title;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  function stopTimer() {
    if (STATE.timerId) {
      clearInterval(STATE.timerId);
      STATE.timerId = null;
    }
  }

  function getCat(catId) {
    return DATA.categories.find((c) => c.id === catId) || { id: catId, num: "?", title: catId };
  }

  function getUserTopicStats(u, catId) {
    const qs = DATA.questions.filter((q) => q.c === catId);
    let mastered = 0, seen = 0, totalOk = 0, totalAttempts = 0, weakCount = 0;
    for (const q of qs) {
      const rec = u.zim.items[q.id];
      if (rec && (rec.ok > 0 || rec.fail > 0)) {
        seen++;
        totalOk += rec.ok;
        totalAttempts += rec.ok + rec.fail;
        if (rec.lastOk && rec.ok > 0) mastered++;
        if (!rec.lastOk || rec.fail > rec.ok) weakCount++;
      }
    }
    const pct = qs.length ? Math.round((mastered / qs.length) * 100) : 0;
    const accuracy = totalAttempts > 0 ? Math.round((totalOk / totalAttempts) * 100) : null;
    let color = "var(--border-strong)";
    if (seen > 0) {
      if (accuracy >= 80 && pct >= 50) color = "var(--success)";
      else if (accuracy < 60 || weakCount >= 3) color = "var(--danger)";
      else color = "var(--primary)";
    }
    return { total: qs.length, mastered, seen, pct, accuracy, weakCount, color };
  }

  function getWeakQuestions(u) {
    return DATA.questions.filter((q) => {
      const r = u.zim.items[q.id];
      return r && (!r.lastOk || r.fail > r.ok);
    });
  }

  function prepareMcq(q) {
    const perm = shuffle([0, 1, 2]);
    return {
      id: q.id,
      c: q.c,
      q: q.q,
      options: perm.map((i) => q.o[i]),
      correctIdx: perm.indexOf(q.a),
      e: q.e || "",
      answered: false,
      choice: null,
      isCorrect: false,
      eliminated: [],
      shownAt: Date.now(),
      timeMs: 0,
    };
  }

  function syncTopbar() {
    const u = H.getActiveUser();
    const lv = H.getLevelInfo(u.xp);
    document.getElementById("topUserName").textContent = u.name;
    document.getElementById("topUserLvl").textContent = `Lv. ${lv.level}`;

    const brandIcon = document.getElementById("brandMarkIcon");
    if (brandIcon && !brandIcon.innerHTML) brandIcon.innerHTML = I("sparkles", 16);

    const themeBtn = document.getElementById("themeToggleBtn");
    if (themeBtn) themeBtn.innerHTML = H.STORE.colorMode === "dark" ? I("sun", 16) : I("moon", 16);

    document.querySelectorAll("#mainNav .nav-link").forEach((btn) => {
      const v = btn.dataset.view;
      const isQuiz = ["quiz_setup", "quiz_run", "quiz_result"].includes(STATE.view) && v === "quiz_setup";
      btn.classList.toggle("active", STATE.view === v || isQuiz);
    });
  }

  function render() {
    H.applyAppearance();
    syncTopbar();
    const root = document.getElementById("appRoot");

    switch (STATE.view) {
      case "home": renderHome(root); break;
      case "quiz_setup": renderQuizSetup(root); break;
      case "quiz_run": renderQuizRun(root); break;
      case "quiz_result": renderQuizResult(root); break;
      case "flashcards": renderFlashcards(root); break;
      case "infinite": renderInfinite(root); break;
      case "progress": renderProgress(root); break;
      case "rewards": renderRewards(root); break;
      case "cheatsheet": renderCheatsheet(root); break;
      default: renderHome(root);
    }
  }

  /* ==========================================================================
     HOME — Graphical Bento Grid & Visual Chapter Tiles
     ========================================================================== */
  function renderHome(root) {
    const u = H.getActiveUser();
    const lv = H.getLevelInfo(u.xp);
    const weakQs = getWeakQuestions(u);
    const totalMastered = DATA.questions.filter((q) => u.zim.items[q.id]?.lastOk && u.zim.items[q.id]?.ok > 0).length;

    root.innerHTML = `
      <section class="hero-profile">
        <div class="hp-left">
          ${Ring(lv.pct, 54, 5, "var(--primary)", `Lv.${lv.level}`)}
          <div>
            <div style="font-size:16px;font-weight:800;letter-spacing:-0.01em">${H.escapeHtml(u.name)}</div>
            <div class="muted-sm">${H.escapeHtml(lv.rankTitle)} · ${lv.currentXp}/${lv.neededXp} XP</div>
          </div>
        </div>

        <div class="hp-stats">
          <div class="stat-pill" title="Celkové XP">
            <span style="color:var(--primary);display:inline-flex">${I("zap", 15)}</span>
            <span>${u.xp} XP</span>
          </div>
          <div class="stat-pill" title="Zvládnuté teoretické otázky">
            <span style="color:var(--success);display:inline-flex">${I("target", 15)}</span>
            <span>${totalMastered}/${DATA.questions.length}</span>
          </div>
          <div class="stat-pill" id="goRewardsLink" style="cursor:pointer" title="Obchod a odmeny">
            <span style="color:#a78bfa;display:inline-flex">${I("gem", 15)}</span>
            <span>${u.crystals}</span>
          </div>
        </div>
      </section>

      <section class="bento-modes">
        <div class="bento-card featured" id="quickExam40">
          <div class="bento-icon ico-blue">${I("exam", 22)}</div>
          <div class="bento-body">
            <div class="bento-title">Skúška · 40 otázok</div>
            <div class="bento-sub">30 minút · známka A–FX</div>
          </div>
          <span class="bento-arrow">${I("arrowRight", 18)}</span>
        </div>

        <div class="bento-card" id="quickCustomQuiz">
          <div class="bento-icon ico-violet">${I("sliders", 22)}</div>
          <div class="bento-body">
            <div class="bento-title">Vlastný kvíz</div>
            <div class="bento-sub">Počet otázok, časovač a témy</div>
          </div>
          <span class="bento-arrow">${I("arrowRight", 18)}</span>
        </div>

        <div class="bento-card" id="quickFlashcards">
          <div class="bento-icon ico-emerald">${I("layers", 22)}</div>
          <div class="bento-body">
            <div class="bento-title">Kartičky</div>
            <div class="bento-sub">3D flashcards na rýchlu teóriu</div>
          </div>
          <span class="bento-arrow">${I("arrowRight", 18)}</span>
        </div>

        <div class="bento-card" id="quickInfinite">
          <div class="bento-icon ico-amber">${I("infinity", 22)}</div>
          <div class="bento-body">
            <div class="bento-title">Infinite Run</div>
            <div class="bento-sub">Combo XP · rekord ${u.zim.bestInfinite || 0}</div>
          </div>
          <span class="bento-arrow">${I("arrowRight", 18)}</span>
        </div>
      </section>

      <div class="sec-header">
        <span class="sec-label">Témy 1 – 12</span>
        ${
          weakQs.length > 0
            ? `<button class="btn btn-danger btn-sm" id="quickWeakBtn">${I("target", 14)} Slabé miesta (${weakQs.length})</button>`
            : `<span class="muted-sm">Kliknutím na kartu spustíš tému</span>`
        }
      </div>

      <div class="chapter-tiles">
        ${DATA.categories
          .map((cat) => {
            const st = getUserTopicStats(u, cat.id);
            return `
              <div class="ch-tile" data-catquiz="${cat.id}" title="${H.escapeHtml(cat.title)}">
                <div class="ch-tile-top">
                  <span class="ch-num">${H.escapeHtml(cat.num)}</span>
                  ${Ring(st.pct, 36, 3.5, st.color, st.seen ? `${st.pct}%` : "—")}
                </div>
                <div style="padding-right:26px">
                  <div class="ch-name">${H.escapeHtml(shortTitle(cat))}</div>
                  <div class="muted-sm" style="font-size:11.8px;margin-top:2px">${st.mastered}/${st.total} otázok</div>
                </div>
                <button class="ch-fc-mini" data-catfc="${cat.id}" title="Kartičky: ${H.escapeHtml(shortTitle(cat))}">
                  ${I("layers", 15)}
                </button>
              </div>
            `;
          })
          .join("")}
      </div>
    `;

    document.getElementById("goRewardsLink").onclick = () => { STATE.view = "rewards"; render(); };
    document.getElementById("quickExam40").onclick = () => startExam40();
    document.getElementById("quickCustomQuiz").onclick = () => {
      STATE.quizCount = "20";
      STATE.timerMode = "stopwatch";
      STATE.feedbackMode = "instant";
      STATE.view = "quiz_setup";
      render();
    };
    document.getElementById("quickFlashcards").onclick = () => {
      STATE.fcCat = "all"; STATE.fcFilter = "all"; initFlashcardsDeck(); STATE.view = "flashcards"; render();
    };
    document.getElementById("quickInfinite").onclick = () => { STATE.view = "infinite"; render(); };
    document.getElementById("quickWeakBtn")?.addEventListener("click", () => {
      launchQuizWithPool(weakQs, "Slabé otázky", "stopwatch", "instant", false);
    });

    root.querySelectorAll("[data-catquiz]").forEach((el) => {
      el.onclick = () => {
        const cid = el.dataset.catquiz;
        const cat = getCat(cid);
        launchQuizWithPool(DATA.questions.filter((q) => q.c === cid), `${cat.num}. ${shortTitle(cat)}`, "stopwatch", "instant", false);
      };
    });
    root.querySelectorAll("[data-catfc]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        STATE.fcCat = btn.dataset.catfc;
        STATE.fcFilter = "all";
        initFlashcardsDeck();
        STATE.view = "flashcards";
        render();
      };
    });
  }

  /* ==========================================================================
     MODERN GRAPHICAL QUIZ LAUNCHER (ZERO <SELECT> DROPDOWNS!)
     ========================================================================== */
  function startExam40() {
    launchQuizWithPool(shuffle(DATA.questions).slice(0, 40), "Skúškový test (40 otázok)", "countdown", "end", true, 30 * 60);
  }

  function getSelectedPool(weakQs) {
    if (STATE.quizSource === "weak") return weakQs;
    if (STATE.quizSource === "selected") {
      return STATE.selectedCats.size > 0
        ? DATA.questions.filter((q) => STATE.selectedCats.has(q.c))
        : [];
    }
    return DATA.questions;
  }

  function renderQuizSetup(root) {
    const u = H.getActiveUser();
    const weakQs = getWeakQuestions(u);
    const isExamPreset =
      STATE.quizCount === "40" &&
      STATE.timerMode === "countdown" &&
      STATE.feedbackMode === "end" &&
      STATE.quizSource === "all";

    const rawPool = getSelectedPool(weakQs);
    const launchCount =
      STATE.quizCount === "all"
        ? rawPool.length
        : Math.min(rawPool.length, Number(STATE.quizCount) || 20);

    root.innerHTML = `
      <div class="launcher-wrap">
        <div class="glass-card">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:18px">
            <h2 style="font-size:19px;font-weight:800;letter-spacing:-0.02em">Kvíz A/B/C</h2>
            <span class="muted-sm">${rawPool.length} dostupných otázok</span>
          </div>

          <div class="preset-duo">
            <button class="preset-tile ${isExamPreset ? "active" : ""}" id="presetExam">
              <span class="bento-icon ico-blue" style="width:40px;height:40px;border-radius:12px">${I("exam", 19)}</span>
              <div>
                <div style="font-weight:700;font-size:14px">Skúška · 40 ot.</div>
                <div class="muted-sm" style="font-size:12px">30 min · vyhodnotenie na konci</div>
              </div>
            </button>

            <button class="preset-tile ${!isExamPreset ? "active" : ""}" id="presetCustom">
              <span class="bento-icon ico-violet" style="width:40px;height:40px;border-radius:12px">${I("sliders", 19)}</span>
              <div>
                <div style="font-weight:700;font-size:14px">Vlastný tréning</div>
                <div class="muted-sm" style="font-size:12px">Ľubovoľný počet, čas a témy</div>
              </div>
            </button>
          </div>

          <div class="cfg-block">
            <div class="cfg-title">Počet otázok</div>
            <div class="seg-group">
              ${[
                { v: "10", l: "10" },
                { v: "20", l: "20" },
                { v: "40", l: "40" },
                { v: "all", l: "Všetky" },
              ]
                .map(
                  (o) =>
                    `<button class="seg-btn ${STATE.quizCount === o.v ? "active" : ""}" data-qcnt="${o.v}">${o.l}</button>`
                )
                .join("")}
            </div>
          </div>

          <div class="cfg-block">
            <div class="cfg-title">Časovač</div>
            <div class="seg-group">
              <button class="seg-btn ${STATE.timerMode === "countdown" ? "active" : ""}" data-qtmr="countdown">
                ${I("hourglass", 15)} <span>Odpočet</span>
              </button>
              <button class="seg-btn ${STATE.timerMode === "stopwatch" ? "active" : ""}" data-qtmr="stopwatch">
                ${I("clock", 15)} <span>Stopky</span>
              </button>
              <button class="seg-btn ${STATE.timerMode === "none" ? "active" : ""}" data-qtmr="none">
                ${I("infinity", 15)} <span>Bez času</span>
              </button>
            </div>
          </div>

          <div class="cfg-block">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:9px">
              <span class="cfg-title" style="margin-bottom:0">Okruh otázok</span>
              ${
                STATE.quizSource === "selected" && STATE.selectedCats.size > 0
                  ? `<button class="btn btn-ghost btn-sm" style="padding:2px 8px;font-size:12px" id="btnClrTopics">Zrušiť výber</button>`
                  : ""
              }
            </div>
            <div class="seg-group">
              <button class="seg-btn ${STATE.quizSource === "all" ? "active" : ""}" data-qsrc="all">
                ${I("globe", 15)} <span>Všetky</span>
              </button>
              <button class="seg-btn ${STATE.quizSource === "weak" ? "active" : ""}" data-qsrc="weak">
                ${I("target", 15)} <span>Slabé (${weakQs.length})</span>
              </button>
              <button class="seg-btn ${STATE.quizSource === "selected" ? "active" : ""}" data-qsrc="selected">
                ${I("grid", 15)} <span>Vybrať${STATE.selectedCats.size ? ` (${STATE.selectedCats.size})` : ""}</span>
              </button>
            </div>

            ${
              STATE.quizSource === "selected"
                ? `
                <div class="picker-grid">
                  ${DATA.categories
                    .map(
                      (c) => `
                      <button class="pick-tile ${STATE.selectedCats.has(c.id) ? "on" : ""}" data-pick="${c.id}">
                        <span class="pick-num">${H.escapeHtml(c.num)}</span>
                        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${H.escapeHtml(shortTitle(c))}</span>
                      </button>
                    `
                    )
                    .join("")}
                </div>
              `
                : ""
            }
          </div>

          <div class="switch-row" id="toggleInstantFb">
            <div>
              <div style="font-weight:600;font-size:13.8px">Okamžité vysvetlenie</div>
              <div class="muted-sm" style="font-size:12px">${
                STATE.feedbackMode === "instant" ? "Ukáže správnu odpoveď hneď po kliknutí" : "Vyhodnotí všetko až na konci testu"
              }</div>
            </div>
            <div class="toggle-pill ${STATE.feedbackMode === "instant" ? "on" : ""}"></div>
          </div>

          <button class="btn btn-primary btn-cta-lg" id="btnGoQuiz" ${launchCount === 0 ? "disabled" : ""}>
            <span>${
              launchCount === 0
                ? STATE.quizSource === "selected"
                  ? "Vyber aspoň jednu tému"
                  : "Žiadne slabé otázky"
                : `Spustiť kvíz · ${launchCount} otázok`
            }</span>
            ${launchCount > 0 ? I("arrowRight", 18) : ""}
          </button>
        </div>
      </div>
    `;

    document.getElementById("presetExam").onclick = () => {
      STATE.quizCount = "40";
      STATE.timerMode = "countdown";
      STATE.feedbackMode = "end";
      STATE.quizSource = "all";
      render();
    };
    document.getElementById("presetCustom").onclick = () => {
      if (isExamPreset) {
        STATE.quizCount = "20";
        STATE.timerMode = "stopwatch";
        STATE.feedbackMode = "instant";
      }
      render();
    };

    root.querySelectorAll("[data-qcnt]").forEach((b) => {
      b.onclick = () => { STATE.quizCount = b.dataset.qcnt; render(); };
    });
    root.querySelectorAll("[data-qtmr]").forEach((b) => {
      b.onclick = () => { STATE.timerMode = b.dataset.qtmr; render(); };
    });
    root.querySelectorAll("[data-qsrc]").forEach((b) => {
      b.onclick = () => { STATE.quizSource = b.dataset.qsrc; render(); };
    });
    document.getElementById("btnClrTopics")?.addEventListener("click", () => {
      STATE.selectedCats.clear();
      render();
    });
    root.querySelectorAll("[data-pick]").forEach((b) => {
      b.onclick = () => {
        const cid = b.dataset.pick;
        if (STATE.selectedCats.has(cid)) STATE.selectedCats.delete(cid);
        else STATE.selectedCats.add(cid);
        render();
      };
    });
    document.getElementById("toggleInstantFb").onclick = () => {
      STATE.feedbackMode = STATE.feedbackMode === "instant" ? "end" : "instant";
      render();
    };

    document.getElementById("btnGoQuiz").onclick = () => {
      let pool = getSelectedPool(weakQs);
      if (!pool.length) return;
      let title = "Mix tém 1–12";
      if (STATE.quizSource === "weak") title = "Slabé otázky";
      else if (STATE.quizSource === "selected") title = `Vybrané témy (${STATE.selectedCats.size})`;
      else if (isExamPreset) title = "Skúškový test (40 otázok)";

      pool = shuffle(pool);
      const is40 = STATE.quizCount === "40" && pool.length >= 40;
      if (STATE.quizCount !== "all") pool = pool.slice(0, Number(STATE.quizCount) || 20);
      const lim = STATE.timerMode === "countdown" ? (pool.length === 40 ? 30 * 60 : Math.max(60, pool.length * 45)) : 0;
      launchQuizWithPool(pool, title, STATE.timerMode, STATE.feedbackMode, is40, lim);
    };
  }

  /* ==========================================================================
     ACTIVE QUIZ RUN & RESULTS
     ========================================================================== */
  function launchQuizWithPool(rawPool, title, timerMode, feedbackMode, isExam40, customLimitSec = 0) {
    stopTimer();
    const items = shuffle(rawPool).map(prepareMcq);
    items[0].shownAt = Date.now();
    const limit = timerMode === "countdown" ? customLimitSec || items.length * 45 : 0;
    STATE.quiz = {
      title,
      timerMode,
      feedbackMode,
      isExam40: Boolean(isExam40),
      items,
      index: 0,
      combo: 0,
      xpEarned: 0,
      elapsedSec: 0,
      remainingSec: limit,
      timedOut: false,
    };
    STATE.view = "quiz_run";

    if (timerMode !== "none") {
      STATE.timerId = setInterval(() => {
        if (!STATE.quiz || STATE.view !== "quiz_run") return;
        STATE.quiz.elapsedSec += 1;
        if (STATE.quiz.timerMode === "countdown") {
          STATE.quiz.remainingSec -= 1;
          if (STATE.quiz.remainingSec <= 0) {
            STATE.quiz.remainingSec = 0;
            STATE.quiz.timedOut = true;
            finishQuiz();
            return;
          }
        }
        const el = document.getElementById("liveTimer");
        if (el) {
          el.textContent =
            STATE.quiz.timerMode === "countdown" ? fmtTime(STATE.quiz.remainingSec) : fmtTime(STATE.quiz.elapsedSec);
        }
      }, 1000);
    }
    render();
    window.scrollTo({ top: 0 });
  }

  function renderQuizRun(root) {
    const qz = STATE.quiz;
    const u = H.getActiveUser();
    const item = qz.items[qz.index];
    const total = qz.items.length;
    const cat = getCat(item.c);
    const letters = ["A", "B", "C"];
    const answeredCount = qz.items.filter((x) => x.answered).length;
    const correctCount = qz.items.filter((x) => x.answered && x.isCorrect).length;
    const pct = Math.round(((qz.index + (item.answered ? 1 : 0)) / total) * 100);

    root.innerHTML = `
      <div class="study-wrap">
        <div class="study-top">
          <button class="btn btn-ghost btn-sm" id="btnAbortQuiz">${I("arrowLeft", 15)} Ukončiť</button>
          <div class="study-meta">
            ${
              qz.feedbackMode === "instant" && !item.answered && item.eliminated.length === 0 && u.jokers > 0
                ? `<button class="meta-pill" style="cursor:pointer" id="btnJoker">${I("sparkles", 13)} 50:50 (${u.jokers})</button>`
                : ""
            }
            ${
              qz.feedbackMode === "instant" && qz.combo >= 2
                ? `<span class="meta-pill" style="color:var(--warning)">${I("flame", 14)} ${qz.combo}×</span>`
                : ""
            }
            <span class="meta-pill">${qz.feedbackMode === "instant" ? `${correctCount}/${answeredCount}` : `${answeredCount}/${total}`}</span>
            ${
              qz.timerMode !== "none"
                ? `<span class="meta-pill" style="${
                    qz.timerMode === "countdown" && qz.remainingSec <= 120 ? "color:var(--danger);border-color:var(--danger-border)" : ""
                  }">${I("clock", 13)} <span id="liveTimer">${
                    qz.timerMode === "countdown" ? fmtTime(qz.remainingSec) : fmtTime(qz.elapsedSec)
                  }</span></span>`
                : ""
            }
          </div>
        </div>

        <div class="thin-bar"><div class="thin-bar-fill" style="width:${pct}%"></div></div>

        <div class="glass-card">
          <div class="q-meta">
            <span>Téma ${H.escapeHtml(cat.num)} · ${H.escapeHtml(shortTitle(cat))}</span>
            <span>${qz.index + 1} / ${total}</span>
          </div>

          <div class="q-prompt">${H.renderRichText(item.q)}</div>

          <div class="options-list">
            ${item.options
              .map((opt, idx) => {
                let cls = "opt-btn";
                let badge = letters[idx];
                if (item.eliminated.includes(idx)) cls += " eliminated";
                if (item.answered) {
                  if (qz.feedbackMode === "instant") {
                    if (idx === item.correctIdx) { cls += " correct"; badge = "✓"; }
                    else if (idx === item.choice) { cls += " wrong"; badge = "✗"; }
                  } else if (idx === item.choice) {
                    cls += " selected";
                  }
                }
                return `
                  <button class="${cls}" data-qopt="${idx}" ${item.answered && qz.feedbackMode === "instant" ? "disabled" : ""}>
                    <span class="opt-letter">${badge}</span>
                    <span>${H.renderRichText(opt)}</span>
                  </button>
                `;
              })
              .join("")}
          </div>

          ${
            item.answered && qz.feedbackMode === "instant"
              ? `<div class="explain-box ${item.isCorrect ? "ok" : "bad"}">${H.renderRichText(item.e)}</div>`
              : ""
          }

          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:20px">
            <span class="muted-sm"><kbd>A</kbd> <kbd>B</kbd> <kbd>C</kbd> · <kbd>Enter</kbd></span>
            <div style="display:flex;gap:8px">
              ${qz.feedbackMode === "end" && qz.index > 0 ? `<button class="btn btn-secondary btn-sm" id="btnPrevQ">Späť</button>` : ""}
              ${
                qz.feedbackMode === "end"
                  ? qz.index < total - 1
                    ? `<button class="btn btn-secondary btn-sm" id="btnNextQ">Ďalej ${I("arrowRight", 14)}</button>`
                    : `<button class="btn btn-primary btn-sm" id="btnFinQ">Vyhodnotiť test</button>`
                  : item.answered
                  ? `<button class="btn btn-primary btn-sm" id="btnNextQ">${qz.index === total - 1 ? "Výsledok" : "Ďalej"} ${I("arrowRight", 14)}</button>`
                  : ""
              }
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById("btnAbortQuiz").onclick = () => {
      if (answeredCount > 0 && confirm("Vyhodnotiť doterajšie odpovede?")) finishQuiz();
      else { stopTimer(); STATE.quiz = null; STATE.view = "home"; render(); }
    };
    document.getElementById("btnJoker")?.addEventListener("click", () => {
      const wrongs = [0, 1, 2].filter((i) => i !== item.correctIdx && !item.eliminated.includes(i));
      if (!wrongs.length || u.jokers <= 0) return;
      u.jokers -= 1;
      H.saveStore();
      item.eliminated.push(wrongs[Math.floor(Math.random() * wrongs.length)]);
      render();
    });
    root.querySelectorAll("[data-qopt]").forEach((b) => (b.onclick = () => chooseQuizOption(Number(b.dataset.qopt))));
    document.getElementById("btnPrevQ")?.addEventListener("click", () => { qz.index -= 1; render(); });
    document.getElementById("btnNextQ")?.addEventListener("click", () => nextQuizQuestion());
    document.getElementById("btnFinQ")?.addEventListener("click", () => finishQuiz());
  }

  function chooseQuizOption(idx) {
    const qz = STATE.quiz;
    if (!qz || STATE.view !== "quiz_run") return;
    const item = qz.items[qz.index];
    if (item.eliminated.includes(idx)) return;
    if (item.answered && qz.feedbackMode === "instant") return;

    item.timeMs = Math.max(300, Date.now() - (item.shownAt || Date.now()));
    item.choice = idx;
    item.answered = true;
    item.isCorrect = idx === item.correctIdx;

    if (qz.feedbackMode === "instant") {
      if (item.isCorrect) {
        qz.combo += 1;
        H.playSound("ok");
        qz.xpEarned += H.awardXp(15 + (item.timeMs <= 8000 ? 5 : 0), "");
      } else {
        qz.combo = 0;
        H.playSound("bad");
      }
      H.recordQuestionAttempt("zim", item.id, item.isCorrect, item.timeMs, qz.combo);
      render();
    } else {
      render();
      setTimeout(() => {
        if (STATE.quiz === qz && qz.index < qz.items.length - 1) {
          qz.index += 1;
          qz.items[qz.index].shownAt = Date.now();
          render();
        }
      }, 150);
    }
  }

  function nextQuizQuestion() {
    const qz = STATE.quiz;
    if (!qz) return;
    if (qz.index < qz.items.length - 1) {
      qz.index += 1;
      qz.items[qz.index].shownAt = Date.now();
      render();
    } else {
      finishQuiz();
    }
  }

  function finishQuiz() {
    stopTimer();
    const qz = STATE.quiz;
    if (!qz) return;
    const u = H.getActiveUser();

    if (qz.feedbackMode === "end") {
      let streak = 0;
      for (const it of qz.items) {
        const ok = Boolean(it.answered && it.isCorrect);
        streak = ok ? streak + 1 : 0;
        H.recordQuestionAttempt("zim", it.id, ok, it.timeMs || 0, streak);
      }
      const corr = qz.items.filter((x) => x.answered && x.isCorrect).length;
      qz.xpEarned += H.awardXp(corr * 15, "Dokončenie testu");
    }

    const total = qz.items.length;
    const correct = qz.items.filter((x) => x.answered && x.isCorrect).length;
    const pct = total ? Math.round((correct / total) * 100) : 0;
    const avgSec = total ? +(qz.elapsedSec / total).toFixed(1) : 0;

    if (total >= 10 && pct === 100) { H.unlockAchievement("perfect_quiz"); qz.xpEarned += H.awardXp(50, "100 % kvíz"); }
    if (total >= 10 && pct >= 80 && qz.elapsedSec > 0 && avgSec < 7) H.unlockAchievement("speed_demon");
    if (qz.isExam40 || total === 40) {
      u.zim.exams40Completed = (u.zim.exams40Completed || 0) + 1;
      if (pct >= 51) { H.unlockAchievement("exam40_pass"); qz.xpEarned += H.awardXp(100, "Test 40 zvládnutý"); }
      if (pct >= 91) H.unlockAchievement("exam40_ace");
    }

    const gradeInfo = H.getTukeGrade(pct);
    const now = new Date();
    u.zim.history.unshift({
      date: `${now.getDate()}.${now.getMonth() + 1}. ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
      title: qz.title,
      correct,
      total,
      pct,
      grade: gradeInfo.grade,
      elapsedSec: qz.elapsedSec,
    });
    u.zim.history = u.zim.history.slice(0, 50);
    H.saveStore();

    qz.summary = { correct, total, pct, avgSec, gradeInfo };
    STATE.view = "quiz_result";
    render();
    window.scrollTo({ top: 0 });
  }

  function renderQuizResult(root) {
    const qz = STATE.quiz;
    const { correct, total, pct, gradeInfo } = qz.summary;
    const missed = qz.items.filter((x) => !(x.answered && x.isCorrect));

    root.innerHTML = `
      <div class="study-wrap">
        <div class="glass-card" style="margin-bottom:20px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:18px">
          <div style="display:flex;align-items:center;gap:18px">
            ${Ring(pct, 70, 6, gradeInfo.color, gradeInfo.grade)}
            <div>
              <div class="muted-sm">${H.escapeHtml(qz.title)} ${qz.timedOut ? "· Čas vypršal" : ""}</div>
              <div style="font-size:24px;font-weight:800;margin:2px 0">${pct} % · ${H.escapeHtml(gradeInfo.label)}</div>
              <div class="muted-sm">
                Správne ${correct}/${total}
                ${total === 40 ? ` · ${correct * 2}/80 b` : ""}
                ${qz.elapsedSec > 0 ? ` · ${fmtTime(qz.elapsedSec)}` : ""}
                · +${qz.xpEarned} XP
              </div>
            </div>
          </div>
          <div style="display:flex;gap:8px">
            ${missed.length > 0 ? `<button class="btn btn-primary" id="btnRetryMissed">${I("rotate", 15)} Opakovať chyby (${missed.length})</button>` : ""}
            <button class="btn btn-secondary" id="btnBackHome">Prehľad</button>
          </div>
        </div>

        <div class="list-card">
          ${[...missed, ...qz.items.filter((x) => x.answered && x.isCorrect)]
            .map((it) => {
              const ok = it.answered && it.isCorrect;
              const cat = getCat(it.c);
              return `
                <div style="padding:16px 20px;border-bottom:1px solid var(--border)">
                  <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:5px">
                    <span class="muted-sm">Téma ${H.escapeHtml(cat.num)} · ${H.escapeHtml(shortTitle(cat))}</span>
                    <span style="color:${ok ? "var(--success)" : "var(--danger)"};font-weight:700">${ok ? "Správne" : "Chyba"}</span>
                  </div>
                  <div style="font-weight:700;margin-bottom:6px">${H.renderRichText(it.q)}</div>
                  ${!ok && it.choice !== null ? `<div style="font-size:13px;color:var(--danger);margin-bottom:3px">Tvoja: ${H.renderRichText(it.options[it.choice])}</div>` : ""}
                  <div style="font-size:13px;color:var(--success);margin-bottom:5px">Správne: ${H.renderRichText(it.options[it.correctIdx])}</div>
                  <div class="muted-sm">${H.renderRichText(it.e)}</div>
                </div>
              `;
            })
            .join("")}
        </div>
      </div>
    `;

    document.getElementById("btnBackHome").onclick = () => { STATE.quiz = null; STATE.view = "home"; render(); };
    document.getElementById("btnRetryMissed")?.addEventListener("click", () => {
      const raw = missed.map((m) => DATA.questions.find((q) => q.id === m.id)).filter(Boolean);
      launchQuizWithPool(raw, `Opakovanie chýb (${raw.length})`, "stopwatch", "instant", false);
    });
  }

  /* ==========================================================================
     3D FLASHCARDS (CLEAN PILL FILTERS — ZERO <SELECT>)
     ========================================================================== */
  function initFlashcardsDeck() {
    const u = H.getActiveUser();
    let pool = DATA.questions.filter((q) => STATE.fcCat === "all" || q.c === STATE.fcCat);
    if (STATE.fcFilter === "unmastered") {
      pool = pool.filter((q) => !(u.zim.items[q.id]?.lastOk && u.zim.items[q.id]?.ok > 0));
    } else if (STATE.fcFilter === "weak") {
      pool = pool.filter((q) => u.zim.items[q.id] && (!u.zim.items[q.id].lastOk || u.zim.items[q.id].fail > 0));
    }
    STATE.fcDeck = shuffle(pool);
    STATE.fcIndex = 0;
    STATE.fcFlipped = false;
  }

  function renderFlashcards(root) {
    if (!STATE.fcDeck.length && STATE.fcFilter === "all" && STATE.fcCat === "all") initFlashcardsDeck();
    const deck = STATE.fcDeck;
    const card = deck[STATE.fcIndex] || null;
    const activeCatLabel =
      STATE.fcCat === "all" ? "Všetky témy" : `${getCat(STATE.fcCat).num} ${shortTitle(getCat(STATE.fcCat))}`;

    let html = `
      <div class="study-wrap">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:12px">
          <div class="seg-group" style="display:inline-grid;min-width:270px">
            <button class="seg-btn ${STATE.fcFilter === "all" ? "active" : ""}" style="padding:7px 12px;font-size:12.5px" data-fcflt="all">Všetky</button>
            <button class="seg-btn ${STATE.fcFilter === "unmastered" ? "active" : ""}" style="padding:7px 12px;font-size:12.5px" data-fcflt="unmastered">Neovládané</button>
            <button class="seg-btn ${STATE.fcFilter === "weak" ? "active" : ""}" style="padding:7px 12px;font-size:12.5px" data-fcflt="weak">Slabé</button>
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            <button class="pill-tab ${STATE.fcCat !== "all" || STATE.fcPickerOpen ? "active" : ""}" id="fcToggleTopicsBtn" style="display:inline-flex;align-items:center;gap:6px">
              ${I("grid", 14)} <span>${H.escapeHtml(activeCatLabel)}</span>
            </button>
            <span class="meta-pill">${card ? `${STATE.fcIndex + 1} / ${deck.length}` : "0"}</span>
            <button class="icon-btn" id="fcShuffleBtn" title="Premiešať">${I("rotate", 15)}</button>
          </div>
        </div>

        ${
          STATE.fcPickerOpen
            ? `
            <div class="picker-grid" style="margin-bottom:14px">
              <button class="pick-tile ${STATE.fcCat === "all" ? "on" : ""}" data-fccat="all">
                <span class="pick-num">1–12</span>
                <span>Všetky témy</span>
              </button>
              ${DATA.categories
                .map(
                  (c) => `
                  <button class="pick-tile ${STATE.fcCat === c.id ? "on" : ""}" data-fccat="${c.id}">
                    <span class="pick-num">${H.escapeHtml(c.num)}</span>
                    <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${H.escapeHtml(shortTitle(c))}</span>
                  </button>
                `
                )
                .join("")}
            </div>
          `
            : ""
        }
    `;

    if (!card) {
      html += `
        <div class="glass-card" style="text-align:center;padding:44px;margin-top:12px">
          <p class="muted-sm" style="font-size:14px;margin-bottom:16px">V tomto výbere nie sú žiadne kartičky.</p>
          <button class="btn btn-secondary btn-sm" id="fcResetBtn">Zobraziť všetky kartičky</button>
        </div></div>`;
      root.innerHTML = html;
      bindFcControls(root);
      document.getElementById("fcResetBtn").onclick = () => { STATE.fcFilter = "all"; STATE.fcCat = "all"; initFlashcardsDeck(); render(); };
      return;
    }

    const cat = getCat(card.c);
    html += `
        <div class="flashcard-scene" id="fcScene">
          <div class="flashcard-inner ${STATE.fcFlipped ? "is-flipped" : ""}" id="fcInner">
            <div class="flashcard-face">
              <div class="q-meta">
                <span>Téma ${H.escapeHtml(cat.num)} · ${H.escapeHtml(shortTitle(cat))}</span>
                <span><kbd>Space</kbd> otočiť</span>
              </div>
              <div class="fc-question">${H.renderRichText(card.q)}</div>
              <div class="muted-sm" style="text-align:center">Klikni na kartu pre odpoveď</div>
            </div>
            <div class="flashcard-face flashcard-back">
              <div class="q-meta"><span>Správna odpoveď</span><span>Klikni pre otázku</span></div>
              <div style="margin:auto 0">
                <div class="fc-answer">${H.renderRichText(card.o[card.a])}</div>
                <div class="muted-sm" style="font-size:13.8px;line-height:1.6">${H.renderRichText(card.e)}</div>
              </div>
              <div class="muted-sm" style="text-align:center">Ohodnoť nižšie (<kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd>)</div>
            </div>
          </div>
        </div>

        <div class="fc-actions">
          <button class="btn btn-danger" id="fcBad">${I("x", 15)} Nevedel som (1)</button>
          <button class="btn btn-secondary" id="fcMid">Váhal som (2)</button>
          <button class="btn btn-success" id="fcGood">${I("check", 15)} Vedel som (3)</button>
        </div>
      </div>
    `;

    root.innerHTML = html;
    bindFcControls(root);
    document.getElementById("fcScene").onclick = () => {
      STATE.fcFlipped = !STATE.fcFlipped;
      document.getElementById("fcInner")?.classList.toggle("is-flipped", STATE.fcFlipped);
    };
    document.getElementById("fcBad").onclick = () => rateFlashcard("bad");
    document.getElementById("fcMid").onclick = () => rateFlashcard("mid");
    document.getElementById("fcGood").onclick = () => rateFlashcard("good");
  }

  function bindFcControls(root) {
    root.querySelectorAll("[data-fcflt]").forEach((b) => {
      b.onclick = () => { STATE.fcFilter = b.dataset.fcflt; initFlashcardsDeck(); render(); };
    });
    document.getElementById("fcToggleTopicsBtn")?.addEventListener("click", () => {
      STATE.fcPickerOpen = !STATE.fcPickerOpen;
      render();
    });
    root.querySelectorAll("[data-fccat]").forEach((b) => {
      b.onclick = () => {
        STATE.fcCat = b.dataset.fccat;
        STATE.fcPickerOpen = false;
        initFlashcardsDeck();
        render();
      };
    });
    document.getElementById("fcShuffleBtn")?.addEventListener("click", () => {
      initFlashcardsDeck();
      render();
    });
  }

  function rateFlashcard(rating) {
    const card = STATE.fcDeck[STATE.fcIndex];
    if (!card) return;
    const u = H.getActiveUser();
    u.zim.flashcardsReviewed = (u.zim.flashcardsReviewed || 0) + 1;
    H.progressQuest("q_flash", 1, false);
    if (u.zim.flashcardsReviewed >= 25) H.unlockAchievement("flash_25");
    if (u.zim.flashcardsReviewed >= 100) H.unlockAchievement("flash_100");

    if (rating === "good") {
      H.playSound("ok");
      H.recordQuestionAttempt("zim", card.id, true, 0, 0);
      H.awardXp(14, "");
    } else if (rating === "mid") {
      H.awardXp(8, "");
    } else {
      H.playSound("bad");
      H.recordQuestionAttempt("zim", card.id, false, 0, 0);
      H.awardXp(3, "");
      STATE.fcDeck.splice(Math.min(STATE.fcDeck.length, STATE.fcIndex + 4), 0, card);
    }

    STATE.fcIndex = STATE.fcIndex < STATE.fcDeck.length - 1 ? STATE.fcIndex + 1 : 0;
    STATE.fcFlipped = false;
    render();
  }

  /* ==========================================================================
     INFINITE RUN — Graphical Segmented Setup & Survival/Zen Gameplay
     ========================================================================== */
  function pickNextInf(catFilter, lastId) {
    const u = H.getActiveUser();
    let pool = DATA.questions.filter((q) => (catFilter === "all" || q.c === catFilter) && q.id !== lastId);
    if (!pool.length) pool = DATA.questions;
    const weighted = [];
    for (const q of pool) {
      const rec = u.zim.items[q.id];
      const w = !rec ? 2 : !rec.lastOk ? 3 : 1;
      for (let i = 0; i < w; i++) weighted.push(q);
    }
    return prepareMcq(weighted[Math.floor(Math.random() * weighted.length)]);
  }

  function getMult(c) {
    return c >= 30 ? 4 : c >= 18 ? 3 : c >= 10 ? 2 : c >= 5 ? 1.5 : 1;
  }

  function renderInfinite(root) {
    const u = H.getActiveUser();
    const run = STATE.infRun;

    if (!run) {
      root.innerHTML = `
        <div class="launcher-wrap">
          <div class="glass-card">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px">
              <div style="display:flex;align-items:center;gap:13px">
                <span class="bento-icon ico-amber">${I("infinity", 22)}</span>
                <div>
                  <h2 style="font-size:19px;font-weight:800;letter-spacing:-0.02em">Infinite Run</h2>
                  <div class="muted-sm">Séria odpovedí násobí XP až 4×</div>
                </div>
              </div>
              <span class="stat-pill">${I("trophy", 15)} Rekord ${u.zim.bestInfinite || 0}</span>
            </div>

            <div class="cfg-block">
              <div class="cfg-title">Herný režim</div>
              <div class="seg-group">
                <button class="seg-btn ${STATE.infConfigMode === "survival" ? "active" : ""}" data-imode="survival">
                  ${I("heart", 15)} <span>Survival (3 životy)</span>
                </button>
                <button class="seg-btn ${STATE.infConfigMode === "zen" ? "active" : ""}" data-imode="zen">
                  ${I("infinity", 15)} <span>Zen (bez konca)</span>
                </button>
              </div>
            </div>

            <div class="cfg-block">
              <div class="cfg-title">Okruh</div>
              <div class="seg-group">
                <button class="seg-btn ${STATE.infScope === "all" ? "active" : ""}" data-iscp="all">
                  ${I("globe", 15)} <span>Všetky témy 1–12</span>
                </button>
                <button class="seg-btn ${STATE.infScope === "pick" ? "active" : ""}" data-iscp="pick">
                  ${I("grid", 15)} <span>Konkrétna téma</span>
                </button>
              </div>

              ${
                STATE.infScope === "pick"
                  ? `<div class="picker-grid">
                      ${DATA.categories
                        .map(
                          (c) => `
                          <button class="pick-tile ${STATE.infCat === c.id ? "on" : ""}" data-icat="${c.id}">
                            <span class="pick-num">${H.escapeHtml(c.num)}</span>
                            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${H.escapeHtml(shortTitle(c))}</span>
                          </button>
                        `
                        )
                        .join("")}
                    </div>`
                  : ""
              }
            </div>

            <button class="btn btn-primary btn-cta-lg" id="btnStartInf">
              <span>Začať Infinite Run</span>
              ${I("arrowRight", 18)}
            </button>
          </div>
        </div>
      `;

      root.querySelectorAll("[data-imode]").forEach((b) => {
        b.onclick = () => { STATE.infConfigMode = b.dataset.imode; render(); };
      });
      root.querySelectorAll("[data-iscp]").forEach((b) => {
        b.onclick = () => { STATE.infScope = b.dataset.iscp; render(); };
      });
      root.querySelectorAll("[data-icat]").forEach((b) => {
        b.onclick = () => { STATE.infCat = b.dataset.icat; render(); };
      });
      document.getElementById("btnStartInf").onclick = () => {
        const activeCat = STATE.infScope === "all" ? "all" : STATE.infCat;
        STATE.infRun = {
          mode: STATE.infConfigMode,
          cat: activeCat,
          lives: STATE.infConfigMode === "survival" ? 3 : 999,
          score: 0,
          combo: 0,
          maxCombo: 0,
          xpEarned: 0,
          over: false,
          current: pickNextInf(activeCat, null),
        };
        render();
      };
      return;
    }

    if (run.over) {
      root.innerHTML = `
        <div class="launcher-wrap">
          <div class="glass-card" style="text-align:center;padding:38px">
            <div class="bento-icon ico-amber" style="margin:0 auto 14px">${I("trophy", 24)}</div>
            <div class="muted-sm">Koniec behu</div>
            <div style="font-size:32px;font-weight:800;margin:4px 0">${run.score} správnych</div>
            <p class="muted-sm" style="margin-bottom:22px">Max combo ${run.maxCombo}× · +${run.xpEarned} XP · Osobný rekord ${u.zim.bestInfinite || 0}</p>
            <div style="display:flex;justify-content:center;gap:10px">
              <button class="btn btn-primary" id="btnInfAgain">${I("rotate", 15)} Hrať znova</button>
              <button class="btn btn-secondary" id="btnInfHome">Prehľad</button>
            </div>
          </div>
        </div>
      `;
      document.getElementById("btnInfAgain").onclick = () => { STATE.infRun = null; render(); };
      document.getElementById("btnInfHome").onclick = () => { STATE.infRun = null; STATE.view = "home"; render(); };
      return;
    }

    const item = run.current;
    const cat = getCat(item.c);
    const mult = getMult(run.combo);
    const letters = ["A", "B", "C"];

    root.innerHTML = `
      <div class="study-wrap">
        <div class="study-top">
          <button class="btn btn-ghost btn-sm" id="btnStopInf">${I("arrowLeft", 15)} Ukončiť</button>
          <div class="study-meta">
            ${
              !item.answered && item.eliminated.length === 0 && u.jokers > 0
                ? `<button class="meta-pill" style="cursor:pointer" id="btnInfJoker">${I("sparkles", 13)} 50:50 (${u.jokers})</button>`
                : ""
            }
            ${
              run.mode === "survival"
                ? `<span class="meta-pill" style="color:var(--danger)">${I("heart", 14)} ${run.lives}/3</span>`
                : ""
            }
            <span class="meta-pill" style="${run.combo >= 5 ? "color:var(--warning)" : ""}">${I("flame", 14)} ${run.combo} (${mult}×)</span>
            <span class="meta-pill" style="color:var(--text-main)">Skóre ${run.score}</span>
          </div>
        </div>

        <div class="glass-card">
          <div class="q-meta"><span>Téma ${H.escapeHtml(cat.num)} · ${H.escapeHtml(shortTitle(cat))}</span><span>+${run.xpEarned} XP</span></div>
          <div class="q-prompt">${H.renderRichText(item.q)}</div>
          <div class="options-list">
            ${item.options
              .map((opt, idx) => {
                let cls = "opt-btn";
                let b = letters[idx];
                if (item.eliminated.includes(idx)) cls += " eliminated";
                if (item.answered) {
                  if (idx === item.correctIdx) { cls += " correct"; b = "✓"; }
                  else if (idx === item.choice) { cls += " wrong"; b = "✗"; }
                }
                return `<button class="${cls}" data-iopt="${idx}" ${item.answered ? "disabled" : ""}><span class="opt-letter">${b}</span><span>${H.renderRichText(opt)}</span></button>`;
              })
              .join("")}
          </div>
          ${
            item.answered
              ? `<div class="explain-box ${item.isCorrect ? "ok" : "bad"}">${H.renderRichText(item.e)}</div>
                 <div style="display:flex;justify-content:flex-end;margin-top:16px">
                  <button class="btn btn-primary btn-sm" id="btnInfNext">${
                    run.mode === "survival" && run.lives <= 0 ? "Zhrnutie" : "Ďalej"
                  } ${I("arrowRight", 14)}</button>
                 </div>`
              : ""
          }
        </div>
      </div>
    `;

    document.getElementById("btnStopInf").onclick = () => { run.over = true; render(); };
    document.getElementById("btnInfJoker")?.addEventListener("click", () => {
      const wrongs = [0, 1, 2].filter((i) => i !== item.correctIdx && !item.eliminated.includes(i));
      if (!wrongs.length || u.jokers <= 0) return;
      u.jokers -= 1; H.saveStore();
      item.eliminated.push(wrongs[Math.floor(Math.random() * wrongs.length)]);
      render();
    });
    root.querySelectorAll("[data-iopt]").forEach((b) => (b.onclick = () => answerInfinite(Number(b.dataset.iopt))));
    document.getElementById("btnInfNext")?.addEventListener("click", () => advanceInfinite());
  }

  function answerInfinite(idx) {
    const run = STATE.infRun;
    if (!run || run.over || run.current.answered) return;
    const item = run.current;
    if (item.eliminated.includes(idx)) return;

    item.choice = idx;
    item.answered = true;
    item.isCorrect = idx === item.correctIdx;
    const u = H.getActiveUser();

    if (item.isCorrect) {
      run.score += 1;
      run.combo += 1;
      run.maxCombo = Math.max(run.maxCombo, run.combo);
      H.playSound("ok");
      run.xpEarned += H.awardXp(Math.round(14 * getMult(run.combo)), "");
      if (run.score > (u.zim.bestInfinite || 0)) { u.zim.bestInfinite = run.score; H.saveStore(); }
      if (run.score >= 30) H.unlockAchievement("inf_30");
      if (run.score >= 75) H.unlockAchievement("inf_75");
    } else {
      run.combo = 0;
      H.playSound("bad");
      if (run.mode === "survival") run.lives -= 1;
    }
    H.recordQuestionAttempt("zim", item.id, item.isCorrect, Date.now() - item.shownAt, run.combo);
    render();
  }

  function advanceInfinite() {
    const run = STATE.infRun;
    if (!run) return;
    if (run.mode === "survival" && run.lives <= 0) { run.over = true; render(); return; }
    run.current = pickNextInf(run.cat, run.current.id);
    render();
  }

  /* ==========================================================================
     PROGRESS — Visual Rings, Strength Bars & Multi-User Tracking
     ========================================================================== */
  function renderProgress(root) {
    const u = H.getActiveUser();
    const rows = DATA.categories.map((cat) => ({ cat, st: getUserTopicStats(u, cat.id) }));
    const weakQs = getWeakQuestions(u);
    const mastered = DATA.questions.filter((q) => u.zim.items[q.id]?.lastOk && u.zim.items[q.id]?.ok > 0).length;
    const masteredPct = Math.round((mastered / DATA.questions.length) * 100);
    const usersSorted = H.STORE.users.slice().sort((a, b) => b.xp - a.xp);

    root.innerHTML = `
      <div class="sec-header" style="margin-bottom:14px">
        <div style="display:flex;align-items:center;gap:12px">
          ${Ring(masteredPct, 48, 4.5, "var(--primary)", `${masteredPct}%`)}
          <div>
            <div style="font-size:17px;font-weight:800">Progress · ${H.escapeHtml(u.name)}</div>
            <div class="muted-sm">Prehľad silných a slabých tém</div>
          </div>
        </div>
        <button class="btn btn-secondary btn-sm" id="btnSwitchUser">${I("user", 14)} Profily</button>
      </div>

      <div class="kpi-grid">
        <div class="kpi-box"><div class="muted-sm">Ovládané</div><div class="kpi-val">${mastered}/${DATA.questions.length}</div></div>
        <div class="kpi-box"><div class="muted-sm">Celkové XP</div><div class="kpi-val">${u.xp}</div></div>
        <div class="kpi-box"><div class="muted-sm">Slabé otázky</div><div class="kpi-val" style="color:${weakQs.length ? "var(--danger)" : "var(--text-main)"}">${weakQs.length}</div></div>
        <div class="kpi-box"><div class="muted-sm">Infinite rekord</div><div class="kpi-val">${u.zim.bestInfinite || 0}</div></div>
      </div>

      <div class="sec-header"><span class="sec-label">Zvládnutie tém 1 – 12</span></div>
      <div class="list-card" style="margin-bottom:24px">
        ${rows
          .map(
            ({ cat, st }) => `
            <div class="bar-row" data-trcat="${cat.id}">
              <span class="ch-num" style="min-width:44px;text-align:center">${H.escapeHtml(cat.num)}</span>
              <div style="flex:1;min-width:0;font-weight:600">${H.escapeHtml(shortTitle(cat))}</div>
              <span class="muted-sm" style="width:52px;text-align:right">${st.accuracy !== null ? `${st.accuracy} %` : "—"}</span>
              <div class="bar-track">
                <div class="bar-fill" style="width:${st.pct}%;background:${st.color}"></div>
              </div>
              <span class="muted-sm" style="width:44px;text-align:right;font-variant-numeric:tabular-nums">${st.mastered}/${st.total}</span>
            </div>
          `
          )
          .join("")}
      </div>

      ${
        weakQs.length > 0
          ? `
        <div class="sec-header">
          <span class="sec-label">Problémové otázky (${weakQs.length})</span>
          <button class="btn btn-primary btn-sm" id="btnPracticeWeak">Precvičiť slabé ${I("arrowRight", 14)}</button>
        </div>
        <div class="list-card" style="margin-bottom:24px">
          ${weakQs
            .slice(0, 10)
            .map((q) => {
              const r = u.zim.items[q.id];
              const cat = getCat(q.c);
              return `
                <div style="padding:13px 18px;border-bottom:1px solid var(--border)">
                  <div style="display:flex;justify-content:space-between;font-size:12px" class="muted-sm">
                    <span>Téma ${H.escapeHtml(cat.num)} · ${H.escapeHtml(shortTitle(cat))}</span>
                    <span style="color:var(--danger);font-weight:600">${r.fail}× chyba</span>
                  </div>
                  <div style="font-weight:600;margin:3px 0">${H.renderRichText(q.q)}</div>
                  <div style="font-size:13px;color:var(--success)">${H.renderRichText(q.o[q.a])}</div>
                </div>
              `;
            })
            .join("")}
        </div>
      `
          : ""
      }

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:16px">
        <div>
          <div class="sec-header"><span class="sec-label">Používatelia na zariadení</span></div>
          <div class="list-card">
            ${usersSorted
              .map((usr, i) => {
                const inf = H.getLevelInfo(usr.xp);
                return `
                  <div class="row-item">
                    <span>${i + 1}. <strong>${H.escapeHtml(usr.name)}</strong> <span class="muted-sm">· Lv. ${inf.level}</span></span>
                    <span class="muted-sm">${usr.xp} XP</span>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>

        <div>
          <div class="sec-header"><span class="sec-label">Posledné testy</span></div>
          <div class="list-card">
            ${
              !u.zim.history.length
                ? `<div class="row-item"><span class="muted-sm">Zatiaľ žiadne dokončené testy.</span></div>`
                : u.zim.history
                    .slice(0, 6)
                    .map(
                      (h) => `
                  <div class="row-item">
                    <div>
                      <div style="font-weight:600">${H.escapeHtml(h.title)}</div>
                      <div class="muted-sm">${H.escapeHtml(h.date)}</div>
                    </div>
                    <span style="font-weight:700">${h.pct} % (${h.grade})</span>
                  </div>
                `
                    )
                    .join("")
            }
          </div>
        </div>
      </div>
    `;

    document.getElementById("btnSwitchUser").onclick = () => H.openProfileModal(render);
    document.getElementById("btnPracticeWeak")?.addEventListener("click", () => {
      launchQuizWithPool(weakQs, "Slabé otázky", "stopwatch", "instant", false);
    });
    root.querySelectorAll("[data-trcat]").forEach((el) => {
      el.onclick = () => {
        const cat = getCat(el.dataset.trcat);
        launchQuizWithPool(DATA.questions.filter((q) => q.c === cat.id), `${cat.num}. ${shortTitle(cat)}`, "stopwatch", "instant", false);
      };
    });
  }

  /* ==========================================================================
     REWARDS, DAILY QUESTS & SHOP
     ========================================================================== */
  function renderRewards(root) {
    const u = H.getActiveUser();
    const unlockedCount = Object.keys(u.achievements).length;

    root.innerHTML = `
      <div class="sec-header" style="margin-bottom:16px">
        <span style="font-size:18px;font-weight:800">Odmeny &amp; Obchod</span>
        <div style="display:flex;gap:8px">
          <span class="stat-pill"><span style="color:#a78bfa;display:inline-flex">${I("gem", 15)}</span> ${u.crystals}</span>
          <span class="stat-pill"><span style="color:var(--warning);display:inline-flex">${I("sparkles", 15)}</span> 50:50 × ${u.jokers}</span>
        </div>
      </div>

      <div class="sec-header"><span class="sec-label">Denné výzvy</span></div>
      <div class="list-card" style="margin-bottom:24px">
        ${u.daily.quests
          .map((q) => {
            const pct = Math.min(100, Math.round((q.progress / q.goal) * 100));
            return `
              <div class="row-item">
                <span style="flex:1;font-weight:600;${q.done ? "text-decoration:line-through;color:var(--text-muted)" : ""}">${H.escapeHtml(q.label)}</span>
                <div class="bar-track" style="width:90px">
                  <div class="bar-fill" style="width:${pct}%;background:${q.done ? "var(--success)" : "var(--primary)"}"></div>
                </div>
                <span class="muted-sm" style="font-weight:700;min-width:74px;text-align:right;color:${q.done ? "var(--success)" : "var(--primary)"}">
                  ${q.progress}/${q.goal} · +${q.crystals}
                </span>
              </div>
            `;
          })
          .join("")}
      </div>

      <div class="sec-header"><span class="sec-label">Obchod</span></div>
      <div class="list-card" style="margin-bottom:24px">
        <div class="row-item">
          <div><div style="font-weight:600">Žolík 50:50 (+1 ks)</div><div class="muted-sm">Škrtne nesprávnu možnosť v kvíze a Infinite Rune</div></div>
          <button class="btn btn-secondary btn-sm" id="buyJoker" ${u.crystals < 15 ? "disabled" : ""}>15 ${I("gem", 13)}</button>
        </div>
        <div class="row-item">
          <div><div style="font-weight:600">2× XP Boost (15 minút)</div><div class="muted-sm">${H.isBoostActive(u) ? "Práve aktívny" : "Zdvojnásobí získané XP"}</div></div>
          <button class="btn btn-secondary btn-sm" id="buyBoost" ${u.crystals < 30 || H.isBoostActive(u) ? "disabled" : ""}>30 ${I("gem", 13)}</button>
        </div>
        ${H.SHOP_THEMES.map((th) => {
          const owned = u.unlockedThemes.includes(th.id);
          const eq = u.equippedTheme === th.id;
          return `
            <div class="row-item">
              <div style="display:flex;align-items:center;gap:11px">
                <span style="width:16px;height:16px;border-radius:50%;background:${th.color};box-shadow:0 0 10px ${th.color}66"></span>
                <span style="font-weight:600">${H.escapeHtml(th.name)}</span>
              </div>
              ${
                eq
                  ? `<span class="lvl-badge">Aktívna</span>`
                  : owned
                  ? `<button class="btn btn-ghost btn-sm" data-eqth="${th.id}">Použiť</button>`
                  : `<button class="btn btn-secondary btn-sm" data-buyth="${th.id}" ${u.crystals < th.cost ? "disabled" : ""}>${th.cost} ${I("gem", 13)}</button>`
              }
            </div>
          `;
        }).join("")}
      </div>

      <div class="sec-header"><span class="sec-label">Odznaky (${unlockedCount}/${H.ACHIEVEMENTS.length})</span></div>
      <div class="ach-grid">
        ${H.ACHIEVEMENTS.map((a) => {
          const ok = Boolean(u.achievements[a.id]);
          return `
            <div class="ach-item ${ok ? "unlocked" : ""}">
              <span class="bento-icon ${ok ? "ico-blue" : ""}" style="width:40px;height:40px;border-radius:12px;background:var(--bg-surface-2)">
                ${I("trophy", 18)}
              </span>
              <div style="flex:1;min-width:0">
                <div style="display:flex;justify-content:space-between;font-weight:700;font-size:13.5px">
                  <span>${H.escapeHtml(a.title)}</span>
                  <span class="muted-sm">+${a.reward}</span>
                </div>
                <div class="muted-sm" style="font-size:12px">${H.escapeHtml(a.desc)}</div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;

    document.getElementById("buyJoker").onclick = () => {
      if (u.crystals < 15) return;
      u.crystals -= 15; u.jokers += 1; H.saveStore(); render();
    };
    document.getElementById("buyBoost").onclick = () => {
      if (u.crystals < 30 || H.isBoostActive(u)) return;
      u.crystals -= 30; u.boostUntil = Date.now() + 15 * 60 * 1000; H.saveStore(); render();
    };
    root.querySelectorAll("[data-buyth]").forEach((b) => {
      b.onclick = () => {
        const th = H.SHOP_THEMES.find((x) => x.id === b.dataset.buyth);
        if (!th || u.crystals < th.cost) return;
        u.crystals -= th.cost; u.unlockedThemes.push(th.id); u.equippedTheme = th.id; H.saveStore(); render();
      };
    });
    root.querySelectorAll("[data-eqth]").forEach((b) => {
      b.onclick = () => { u.equippedTheme = b.dataset.eqth; H.saveStore(); render(); };
    });
  }

  /* ==========================================================================
     CHEATSHEET — Search & Clean Pill Filter Tabs
     ========================================================================== */
  function renderCheatsheet(root) {
    const cs = DATA.cheatsheet;
    const q = STATE.cheatQuery.trim().toLowerCase();
    const consts = cs.constants.filter((c) => !q || c.name.toLowerCase().includes(q) || c.sym.toLowerCase().includes(q));

    let html = `
      <div style="margin-bottom:14px">
        <input type="text" id="cheatSearch" class="inp-text" style="width:100%" placeholder="Hľadať vzorec alebo fyzikálnu konštantu..." value="${H.escapeHtml(STATE.cheatQuery)}" />
      </div>
      <div class="pill-tabs" style="margin-bottom:20px">
        <button class="pill-tab ${STATE.cheatSec === "all" ? "active" : ""}" data-cssec="all">Všetky okruhy</button>
        ${cs.sections
          .map(
            (s) =>
              `<button class="pill-tab ${STATE.cheatSec === s.id ? "active" : ""}" data-cssec="${s.id}">${H.escapeHtml(s.title)}</button>`
          )
          .join("")}
      </div>
    `;

    if ((STATE.cheatSec === "all" || q) && consts.length) {
      html += `
        <div class="sec-header"><span class="sec-label">Fyzikálne konštanty</span></div>
        <div class="list-card" style="margin-bottom:22px">
          ${consts
            .map(
              (c) => `
            <div class="row-item">
              <span><strong>${H.renderTex(c.sym, false)}</strong> <span class="muted-sm">· ${H.escapeHtml(c.name)}</span></span>
              <span>${H.renderTex(c.val, false)}</span>
            </div>
          `
            )
            .join("")}
        </div>
      `;
    }

    cs.sections.forEach((sec) => {
      if (STATE.cheatSec !== "all" && STATE.cheatSec !== sec.id) return;
      const fList = sec.formulas.filter((f) => !q || f.label.toLowerCase().includes(q) || f.tex.toLowerCase().includes(q));
      if (!fList.length) return;
      html += `
        <div class="sec-header"><span class="sec-label">${H.escapeHtml(sec.title)}</span></div>
        <div class="list-card" style="margin-bottom:22px">
          ${fList
            .map(
              (f) => `
            <div style="padding:15px 20px;border-bottom:1px solid var(--border);overflow-x:auto">
              <div class="muted-sm" style="margin-bottom:6px;font-weight:600">${H.escapeHtml(f.label)}</div>
              <div>${H.renderTex(f.tex, true)}</div>
            </div>
          `
            )
            .join("")}
        </div>
      `;
    });

    root.innerHTML = html;

    const inp = document.getElementById("cheatSearch");
    if (inp) {
      inp.oninput = () => {
        STATE.cheatQuery = inp.value;
        const pos = inp.selectionStart;
        renderCheatsheet(root);
        const ni = document.getElementById("cheatSearch");
        if (ni) { ni.focus(); ni.setSelectionRange(pos, pos); }
      };
    }
    root.querySelectorAll("[data-cssec]").forEach((b) => {
      b.onclick = () => { STATE.cheatSec = b.dataset.cssec; renderCheatsheet(root); };
    });
  }

  /* ==========================================================================
     EVENTS & KEYBOARD SHORTCUTS
     ========================================================================== */
  function initEvents() {
    document.getElementById("brandHome").onclick = () => { stopTimer(); STATE.view = "home"; render(); };
    document.querySelectorAll("#mainNav .nav-link").forEach((btn) => {
      btn.onclick = () => {
        stopTimer();
        if (btn.dataset.view === "flashcards" && !STATE.fcDeck.length) initFlashcardsDeck();
        STATE.view = btn.dataset.view;
        render();
      };
    });
    document.getElementById("userProfileBtn").onclick = () => H.openProfileModal(render);
    document.getElementById("themeToggleBtn").onclick = () => { H.toggleColorMode(); syncTopbar(); };

    window.addEventListener("keydown", (e) => {
      const tag = (document.activeElement?.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (document.querySelector(".modal-backdrop:not(.hidden)")) return;
      const k = e.key.toLowerCase();

      if (STATE.view === "quiz_run" && STATE.quiz) {
        const item = STATE.quiz.items[STATE.quiz.index];
        if (k === "1" || k === "a") { e.preventDefault(); chooseQuizOption(0); }
        else if (k === "2" || k === "b") { e.preventDefault(); chooseQuizOption(1); }
        else if (k === "3" || k === "c") { e.preventDefault(); chooseQuizOption(2); }
        else if (k === "enter" && item.answered && STATE.quiz.feedbackMode === "instant") { e.preventDefault(); nextQuizQuestion(); }
      } else if (STATE.view === "infinite" && STATE.infRun && !STATE.infRun.over) {
        const item = STATE.infRun.current;
        if (!item.answered) {
          if (k === "1" || k === "a") { e.preventDefault(); answerInfinite(0); }
          else if (k === "2" || k === "b") { e.preventDefault(); answerInfinite(1); }
          else if (k === "3" || k === "c") { e.preventDefault(); answerInfinite(2); }
        } else if (k === "enter") {
          e.preventDefault(); advanceInfinite();
        }
      } else if (STATE.view === "flashcards" && STATE.fcDeck.length) {
        if (e.code === "Space") {
          e.preventDefault();
          STATE.fcFlipped = !STATE.fcFlipped;
          document.getElementById("fcInner")?.classList.toggle("is-flipped", STATE.fcFlipped);
        } else if (k === "1") { e.preventDefault(); rateFlashcard("bad"); }
        else if (k === "2") { e.preventDefault(); rateFlashcard("mid"); }
        else if (k === "3") { e.preventDefault(); rateFlashcard("good"); }
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initEvents();
    render();
    H.ensureOnboarded(render);
  });
})();
