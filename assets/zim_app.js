/* ==========================================================================
   ZIM Main Application — Quiz (ABC + Timer + 40 Exam), Flashcards, Infinite Run,
   Per-User Weak/Strong Topic Tracking & Reward Shop
   ========================================================================== */
(function () {
  "use strict";

  const H = window.StudyHub;
  const DATA = window.ZIM_DATA;

  const STATE = {
    view: "home", // 'home' | 'quiz_setup' | 'quiz_run' | 'quiz_result' | 'flashcards' | 'infinite' | 'progress' | 'rewards' | 'cheatsheet'
    // Quiz setup config:
    selectedCats: new Set(),
    quizSource: "all",       // 'all' | 'selected' | 'weak'
    quizCount: "40",         // '10' | '20' | '40' | 'all'
    timerMode: "countdown",  // 'countdown' | 'stopwatch' | 'none'
    feedbackMode: "instant", // 'instant' | 'end'
    // Active quiz session:
    quiz: null,
    // Flashcards state:
    fcCat: "all",
    fcFilter: "all",         // 'all' | 'unmastered' | 'weak'
    fcDeck: [],
    fcIndex: 0,
    fcFlipped: false,
    // Infinite Run state:
    infConfigMode: "survival", // 'survival' | 'zen'
    infCat: "all",
    infRun: null,
    // Cheatsheet search:
    cheatQuery: "",
    cheatSec: "all",
    // Timer interval:
    timerId: null,
  };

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
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function stopTimer() {
    if (STATE.timerId) {
      clearInterval(STATE.timerId);
      STATE.timerId = null;
    }
  }

  function getCat(catId) {
    return DATA.categories.find((c) => c.id === catId) || { id: catId, num: "?", title: catId, icon: "📘", color: "#3b82f6" };
  }

  /* -------------------- USER ANALYTICS HELPERS -------------------- */
  function getUserTopicStats(u, catId) {
    const qs = DATA.questions.filter((q) => q.c === catId);
    let mastered = 0;
    let seen = 0;
    let totalOk = 0;
    let totalAttempts = 0;
    let weakCount = 0;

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
    const accuracy = totalAttempts > 0 ? Math.round((totalOk / totalAttempts) * 100) : null;
    let status = { cls: "str-new", label: "Netrénované" };
    if (seen > 0) {
      if (accuracy >= 80 && mastered >= Math.ceil(qs.length * 0.5)) {
        status = { cls: "str-strong", label: `🟢 Ide ti to (${accuracy} %)` };
      } else if (accuracy < 60 || weakCount >= 3) {
        status = { cls: "str-weak", label: `🔴 Slabé miesto (${accuracy} %)` };
      } else {
        status = { cls: "str-mid", label: `🟡 Rozpracované (${accuracy} %)` };
      }
    }
    return { total: qs.length, mastered, seen, accuracy, weakCount, status };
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

  /* -------------------- TOPBAR SYNC -------------------- */
  function syncTopbar() {
    const u = H.getActiveUser();
    const lv = H.getLevelInfo(u.xp);
    document.getElementById("topCrystals").textContent = u.crystals;
    document.getElementById("topUserAvatar").textContent = u.avatar;
    document.getElementById("topUserName").textContent = u.name;
    document.getElementById("topUserLvl").textContent = `Lv. ${lv.level} • ${lv.pct}%`;
    document.getElementById("themeToggleBtn").textContent = H.STORE.colorMode === "dark" ? "☀️" : "🌙";

    document.querySelectorAll("#mainNav .nav-pill").forEach((btn) => {
      const v = btn.dataset.view;
      const isQuizView = ["quiz_setup", "quiz_run", "quiz_result"].includes(STATE.view) && v === "quiz_setup";
      btn.classList.toggle("active", STATE.view === v || isQuizView);
    });
  }

  function render() {
    H.applyAppearance();
    syncTopbar();
    const root = document.getElementById("appRoot");

    switch (STATE.view) {
      case "home":
        renderHome(root);
        break;
      case "quiz_setup":
        renderQuizSetup(root);
        break;
      case "quiz_run":
        renderQuizRun(root);
        break;
      case "quiz_result":
        renderQuizResult(root);
        break;
      case "flashcards":
        renderFlashcards(root);
        break;
      case "infinite":
        renderInfinite(root);
        break;
      case "progress":
        renderProgress(root);
        break;
      case "rewards":
        renderRewards(root);
        break;
      case "cheatsheet":
        renderCheatsheet(root);
        break;
      default:
        renderHome(root);
    }
  }

  /* -------------------- 1. HOME VIEW -------------------- */
  function renderHome(root) {
    const u = H.getActiveUser();
    const lv = H.getLevelInfo(u.xp);
    const weakQs = getWeakQuestions(u);
    const totalMastered = DATA.questions.filter((q) => u.zim.items[q.id]?.lastOk && u.zim.items[q.id]?.ok > 0).length;
    const boostActive = H.isBoostActive(u);

    let html = `
      <section class="profile-banner">
        <div class="pb-left">
          <div class="pb-avatar" id="bannerAvatarBtn" title="Klikni pre správu profilov">${u.avatar}</div>
          <div class="pb-details">
            <div class="pb-rank-row">
              <span style="font-size:18px;font-weight:800">${H.escapeHtml(u.name)}</span>
              <span class="lvl-badge">LEVEL ${lv.level}</span>
              <span class="rank-badge">${lv.rankIcon} ${H.escapeHtml(lv.rankTitle)}</span>
              ${u.streakDays > 0 ? `<span class="boost-badge">🔥 ${u.streakDays} dňový streak</span>` : ""}
              ${boostActive ? `<span class="boost-badge">⚡ 2x XP aktívny</span>` : ""}
            </div>
            <div class="xp-bar-outer">
              <div class="xp-bar-inner" style="width:${lv.pct}%"></div>
            </div>
            <div class="xp-meta-row">
              <span>${lv.currentXp} / ${lv.neededXp} XP do Levelu ${lv.level + 1} (Celkovo ${u.xp} XP)</span>
              <span>ZIM ovládané: ${totalMastered} / ${DATA.questions.length} • 🃏 Žolíky: ${u.jokers}</span>
            </div>
          </div>
        </div>

        <div class="quests-box">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px">
            <span style="font-size:12px;font-weight:800;text-transform:uppercase;color:var(--text-muted)">🎯 Denné výzvy</span>
            <span class="muted-sm">Odmeny XP + 💎</span>
          </div>
          ${u.daily.quests
            .map(
              (q) => `
            <div class="quest-row ${q.done ? "done" : ""}">
              <span style="font-weight:600">${q.done ? "✅ " : "🔸 "}${H.escapeHtml(q.label)}</span>
              <span style="font-weight:800;white-space:nowrap;color:${q.done ? "var(--success)" : "var(--primary)"}">
                ${q.progress}/${q.goal}
              </span>
            </div>
          `
            )
            .join("")}
        </div>
      </section>

      <section class="modes-grid">
        <div class="mode-card highlight" id="quickExam40">
          <div>
            <span class="mode-tag">🎓 Skúškový Test</span>
            <div class="mode-title">Test zo 40 otázok (A/B/C)</div>
            <p class="mode-desc">Reálna simulácia skúšky ZIM: 40 teoretických otázok A/B/C, časomer 30:00 min, známka A–FX a bonusové XP.</p>
          </div>
          <div class="mode-cta">Spustiť 40-otázkový test →</div>
        </div>

        <div class="mode-card" id="quickInfinite">
          <div>
            <span class="mode-tag">♾️ Survival &amp; Combo</span>
            <div class="mode-title">Infinite Run otázok</div>
            <p class="mode-desc">Nekonečný prúd A/B/C otázok! Buduj combo násobič až 4x XP, preži s 3 životmi ❤️ (Rekord: ${u.zim.bestInfinite || 0}).</p>
          </div>
          <div class="mode-cta">Štart Infinite Run →</div>
        </div>

        <div class="mode-card" id="quickFlashcards">
          <div>
            <span class="mode-tag">🃏 3D Kartičky</span>
            <div class="mode-title">Flashcards opakovanie</div>
            <p class="mode-desc">Otáčacie teoretické kartičky s okamžitým vysvetlením a triedením na „Viem / Váham / Neviem“.</p>
          </div>
          <div class="mode-cta">Otvoriť Flashcards →</div>
        </div>

        <div class="mode-card" id="quickWeakPractice">
          <div>
            <span class="mode-tag">${weakQs.length > 0 ? "🔴 Zlepšenie" : "📊 Analytika"}</span>
            <div class="mode-title">${weakQs.length > 0 ? `Opraviť slabé miesta (${weakQs.length})` : "Čo mi ide a čo nie"}</div>
            <p class="mode-desc">${
              weakQs.length > 0
                ? "Spusti cielený tréning presne z otázok, v ktorých robíš chyby, a premeň ich na silné témy."
                : "Pozri si detailný rozbor úspešnosti po kapitolách, históriu testov a porovnanie profilov."
            }</p>
          </div>
          <div class="mode-cta">${weakQs.length > 0 ? "Trénovať slabé otázky →" : "Zobraziť môj progress →"}</div>
        </div>
      </section>

      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:10px">
        <div>
          <h2 style="font-size:18px">📚 Teoretické okruhy ZIM — Témy 1. až 12. (${DATA.questions.length} otázok)</h2>
          <p class="muted-sm">Sleduj priamo na kartách, ktoré kapitoly už ovládaš a kde máš rezervy.</p>
        </div>
        <button class="btn btn-secondary btn-sm" id="goCustomQuizBtn">⚙️ Vlastný výber tém &amp; časovača</button>
      </div>

      <section class="topics-grid">
        ${DATA.categories
          .map((cat) => {
            const st = getUserTopicStats(u, cat.id);
            const pct = Math.round((st.mastered / st.total) * 100);
            return `
              <div class="topic-card">
                <div class="topic-strip" style="background:${cat.color}"></div>
                <div>
                  <div class="topic-header">
                    <div style="display:flex;align-items:center;gap:11px">
                      <div class="topic-icon-box">${cat.icon}</div>
                      <div>
                        <div style="font-size:11px;font-weight:800;color:var(--primary)">TÉMA ${H.escapeHtml(cat.num)}</div>
                        <div style="font-size:15.5px;font-weight:800;line-height:1.25">${H.escapeHtml(cat.title)}</div>
                      </div>
                    </div>
                    <span class="strength-pill ${st.status.cls}">${st.status.label}</span>
                  </div>
                  <p class="muted-sm" style="margin-top:10px;line-height:1.45">${H.escapeHtml(cat.desc)}</p>
                </div>

                <div>
                  <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;color:var(--text-muted);margin-bottom:5px">
                    <span>Ovládané: ${st.mastered} / ${st.total}</span>
                    <span>${pct} %</span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill" style="width:${pct}%"></div>
                  </div>
                  <div style="display:flex;justify-content:space-between;gap:8px;margin-top:12px">
                    <button class="btn btn-ghost btn-sm" style="flex:1" data-catfc="${cat.id}">🃏 Kartičky</button>
                    <button class="btn btn-primary btn-sm" style="flex:1" data-catquiz="${cat.id}">🅰️ Kvíz A/B/C →</button>
                  </div>
                </div>
              </div>
            `;
          })
          .join("")}
      </section>
    `;

    root.innerHTML = html;

    document.getElementById("bannerAvatarBtn").onclick = () => H.openProfileModal(render);
    document.getElementById("quickExam40").onclick = () => startExam40();
    document.getElementById("quickInfinite").onclick = () => {
      STATE.view = "infinite";
      render();
    };
    document.getElementById("quickFlashcards").onclick = () => {
      STATE.fcCat = "all";
      STATE.fcFilter = "all";
      initFlashcardsDeck();
      STATE.view = "flashcards";
      render();
    };
    document.getElementById("quickWeakPractice").onclick = () => {
      if (weakQs.length > 0) {
        launchQuizWithPool(weakQs, "Oprava mojich slabých miest", "stopwatch", "instant", false);
      } else {
        STATE.view = "progress";
        render();
      }
    };
    document.getElementById("goCustomQuizBtn").onclick = () => {
      STATE.view = "quiz_setup";
      render();
    };

    root.querySelectorAll("[data-catquiz]").forEach((btn) => {
      btn.onclick = () => {
        const cid = btn.dataset.catquiz;
        const cat = getCat(cid);
        const pool = DATA.questions.filter((q) => q.c === cid);
        launchQuizWithPool(pool, `Téma ${cat.num}: ${cat.title}`, "stopwatch", "instant", false);
      };
    });

    root.querySelectorAll("[data-catfc]").forEach((btn) => {
      btn.onclick = () => {
        STATE.fcCat = btn.dataset.catfc;
        STATE.fcFilter = "all";
        initFlashcardsDeck();
        STATE.view = "flashcards";
        render();
      };
    });
  }

  /* -------------------- 2. QUIZ SETUP & ENGINE (ABC + TIMER + 40 EXAM) -------------------- */
  function startExam40() {
    const pool = shuffle(DATA.questions).slice(0, 40);
    launchQuizWithPool(pool, "Skúškový test ZIM (40 otázok)", "countdown", "end", true, 30 * 60);
  }

  function renderQuizSetup(root) {
    const u = H.getActiveUser();
    const weakQs = getWeakQuestions(u);

    let html = `
      <div class="study-shell">
        <div class="q-card" style="margin-bottom:18px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px">
            <div>
              <h2 style="font-size:20px">🅰️ Nastavenie A/B/C Kvízu a Skúškového Testu</h2>
              <p class="muted-sm">Zvoľ počet otázok (vrátane ostrého testu zo 40 otázok), meranie času a okruhy.</p>
            </div>
            <button class="btn btn-primary" id="btnInstantExam40">🎓 Rýchly štart: Ostrý test (40 ot. / 30 min)</button>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin-bottom:18px">
            <div>
              <label class="ctrl-label" style="margin-bottom:6px;display:block">Počet otázok</label>
              <select class="inp-select" style="width:100%" id="cfgQuizCount">
                <option value="10" ${STATE.quizCount === "10" ? "selected" : ""}>10 otázok (rýchly kvíz)</option>
                <option value="20" ${STATE.quizCount === "20" ? "selected" : ""}>20 otázok (stredný test)</option>
                <option value="40" ${STATE.quizCount === "40" ? "selected" : ""}>40 otázok (Skúškový formát FEI)</option>
                <option value="all" ${STATE.quizCount === "all" ? "selected" : ""}>Všetky dostupné otázky</option>
              </select>
            </div>

            <div>
              <label class="ctrl-label" style="margin-bottom:6px;display:block">Meranie času</label>
              <select class="inp-select" style="width:100%" id="cfgTimerMode">
                <option value="countdown" ${STATE.timerMode === "countdown" ? "selected" : ""}>⏳ Časový limit (30 min pre 40 ot. / 45s na ot.)</option>
                <option value="stopwatch" ${STATE.timerMode === "stopwatch" ? "selected" : ""}>⏱ Stopky (meranie rýchlosti riešenia)</option>
                <option value="none" ${STATE.timerMode === "none" ? "selected" : ""}>🧘 Bez časovača</option>
              </select>
            </div>

            <div>
              <label class="ctrl-label" style="margin-bottom:6px;display:block">Vyhodnotenie odpovedí</label>
              <select class="inp-select" style="width:100%" id="cfgFeedbackMode">
                <option value="instant" ${STATE.feedbackMode === "instant" ? "selected" : ""}>💡 Okamžite po kliknutí (+ vysvetlenie)</option>
                <option value="end" ${STATE.feedbackMode === "end" ? "selected" : ""}>📝 Až na konci testu (ako na skúške)</option>
              </select>
            </div>

            <div>
              <label class="ctrl-label" style="margin-bottom:6px;display:block">Zdroj otázok</label>
              <select class="inp-select" style="width:100%" id="cfgQuizSource">
                <option value="all" ${STATE.quizSource === "all" ? "selected" : ""}>Všetky témy 1–12 (${DATA.questions.length})</option>
                <option value="selected" ${STATE.quizSource === "selected" ? "selected" : ""}>Iba nižšie označené témy (${STATE.selectedCats.size})</option>
                <option value="weak" ${STATE.quizSource === "weak" ? "selected" : ""}>🔴 Iba moje slabé otázky (${weakQs.length})</option>
              </select>
            </div>
          </div>

          <div style="margin-bottom:18px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
              <span class="ctrl-label">Výber konkrétnych tém (kliknutím označíš / odznačíš):</span>
              <div style="display:flex;gap:8px">
                <button class="btn btn-ghost btn-sm" id="btnSelAllCats">Označiť všetky</button>
                <button class="btn btn-ghost btn-sm" id="btnClearCats">Zrušiť výber</button>
              </div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px">
              ${DATA.categories
                .map((c) => {
                  const on = STATE.selectedCats.has(c.id);
                  return `
                    <button class="btn ${on ? "btn-primary" : "btn-secondary"} btn-sm" data-pickcat="${c.id}">
                      ${c.icon} ${H.escapeHtml(c.num)}. ${H.escapeHtml(c.title)}
                    </button>
                  `;
                })
                .join("")}
            </div>
          </div>

          <button class="btn btn-primary" style="width:100%;padding:12px;font-size:15px" id="btnLaunchConfiguredQuiz">
            🚀 Spustiť A/B/C Kvíz
          </button>
        </div>
      </div>
    `;

    root.innerHTML = html;

    document.getElementById("btnInstantExam40").onclick = () => startExam40();
    document.getElementById("cfgQuizCount").onchange = (e) => (STATE.quizCount = e.target.value);
    document.getElementById("cfgTimerMode").onchange = (e) => (STATE.timerMode = e.target.value);
    document.getElementById("cfgFeedbackMode").onchange = (e) => (STATE.feedbackMode = e.target.value);
    document.getElementById("cfgQuizSource").onchange = (e) => (STATE.quizSource = e.target.value);

    root.querySelectorAll("[data-pickcat]").forEach((b) => {
      b.onclick = () => {
        const cid = b.dataset.pickcat;
        if (STATE.selectedCats.has(cid)) STATE.selectedCats.delete(cid);
        else STATE.selectedCats.add(cid);
        STATE.quizSource = STATE.selectedCats.size > 0 ? "selected" : "all";
        render();
      };
    });

    document.getElementById("btnSelAllCats").onclick = () => {
      DATA.categories.forEach((c) => STATE.selectedCats.add(c.id));
      STATE.quizSource = "selected";
      render();
    };
    document.getElementById("btnClearCats").onclick = () => {
      STATE.selectedCats.clear();
      STATE.quizSource = "all";
      render();
    };

    document.getElementById("btnLaunchConfiguredQuiz").onclick = () => {
      let pool = [];
      let title = "Kvíz ZIM";
      if (STATE.quizSource === "weak") {
        pool = weakQs;
        title = "Tréning slabých otázok";
      } else if (STATE.quizSource === "selected" && STATE.selectedCats.size > 0) {
        pool = DATA.questions.filter((q) => STATE.selectedCats.has(q.c));
        title = `Vybrané témy (${STATE.selectedCats.size})`;
      } else {
        pool = DATA.questions;
        title = "Mix všetkých tém (1–12)";
      }
      if (!pool.length) {
        H.showToast("⚠️ V zvolenom výbere nie sú žiadne otázky.");
        return;
      }
      pool = shuffle(pool);
      const is40 = STATE.quizCount === "40" && pool.length >= 40;
      if (STATE.quizCount !== "all") {
        pool = pool.slice(0, Number(STATE.quizCount) || 20);
      }
      const limitSec =
        STATE.timerMode === "countdown" ? (pool.length === 40 ? 30 * 60 : Math.max(60, pool.length * 45)) : 0;
      launchQuizWithPool(pool, title, STATE.timerMode, STATE.feedbackMode, is40, limitSec);
    };
  }

  function launchQuizWithPool(rawPool, title, timerMode, feedbackMode, isExam40, customLimitSec = 0) {
    stopTimer();
    const items = shuffle(rawPool).map(prepareMcq);
    items[0].shownAt = Date.now();
    const limit = timerMode === "countdown" ? customLimitSec || items.length * 45 : 0;

    STATE.quiz = {
      title,
      timerMode,     // 'countdown' | 'stopwatch' | 'none'
      feedbackMode,  // 'instant' | 'end'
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
        const el = document.getElementById("liveTimerBadge");
        if (el) {
          if (STATE.quiz.timerMode === "countdown") {
            el.textContent = `⏳ ${fmtTime(STATE.quiz.remainingSec)}`;
            el.classList.toggle("timer-urgent", STATE.quiz.remainingSec <= 120);
          } else {
            el.textContent = `⏱ ${fmtTime(STATE.quiz.elapsedSec)}`;
          }
        }
      }, 1000);
    }

    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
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

    let html = `
      <div class="study-shell">
        <div class="hud-bar">
          <div style="display:flex;align-items:center;gap:10px">
            <button class="btn btn-ghost btn-sm" id="btnAbortQuiz">← Ukončiť</button>
            <span style="font-weight:800;font-size:14.5px">${H.escapeHtml(qz.title)}</span>
          </div>
          <div class="hud-chips">
            ${
              qz.feedbackMode === "instant" && !item.answered && item.eliminated.length === 0
                ? `<button class="btn btn-secondary btn-sm" id="btnUseJoker" ${u.jokers <= 0 ? "disabled" : ""} title="Škrtne jednu nesprávnu možnosť">
                    🃏 Žolík (${u.jokers})
                   </button>`
                : ""
            }
            ${
              qz.feedbackMode === "instant" && qz.combo >= 2
                ? `<span class="hud-chip combo-hot">🔥 ${qz.combo}x Combo</span>`
                : ""
            }
            <span class="hud-chip">
              ${
                qz.feedbackMode === "instant"
                  ? `Skóre: ${correctCount}/${answeredCount}`
                  : `Zodpovedané: ${answeredCount}/${total}`
              }
            </span>
            ${
              qz.timerMode !== "none"
                ? `<span class="hud-chip ${
                    qz.timerMode === "countdown" && qz.remainingSec <= 120 ? "timer-urgent" : ""
                  }" id="liveTimerBadge">${
                    qz.timerMode === "countdown"
                      ? "⏳ " + fmtTime(qz.remainingSec)
                      : "⏱ " + fmtTime(qz.elapsedSec)
                  }</span>`
                : ""
            }
          </div>
        </div>

        <div class="progress-track" style="height:8px;margin-bottom:18px">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>

        <div class="q-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
            <span class="rank-badge">${cat.icon} Téma ${H.escapeHtml(cat.num)}: ${H.escapeHtml(cat.title)}</span>
            <span class="muted-sm" style="font-weight:800">Otázka ${qz.index + 1} / ${total}</span>
          </div>

          <div class="q-text">${H.renderRichText(item.q)}</div>

          <div class="options-list">
            ${item.options
              .map((opt, idx) => {
                let cls = "opt-btn";
                let badge = letters[idx];
                if (item.eliminated.includes(idx)) cls += " eliminated";
                if (item.answered) {
                  if (qz.feedbackMode === "instant") {
                    if (idx === item.correctIdx) {
                      cls += " correct";
                      badge = "✓";
                    } else if (idx === item.choice) {
                      cls += " wrong";
                      badge = "✗";
                    }
                  } else if (idx === item.choice) {
                    cls += " selected";
                  }
                }
                return `
                  <button class="${cls}" data-qopt="${idx}" ${
                  item.answered && qz.feedbackMode === "instant" ? "disabled" : ""
                }>
                    <span class="opt-letter">${badge}</span>
                    <span>${H.renderRichText(opt)}</span>
                  </button>
                `;
              })
              .join("")}
          </div>

          ${
            item.answered && qz.feedbackMode === "instant"
              ? `
            <div class="explain-box ${item.isCorrect ? "ok" : "bad"}">
              <div style="font-weight:800;margin-bottom:6px;color:${
                item.isCorrect ? "var(--success)" : "var(--danger)"
              }">
                ${
                  item.isCorrect
                    ? "✓ Správna odpoveď!"
                    : `✗ Nesprávne — správna odpoveď je ${letters[item.correctIdx]}`
                }
              </div>
              <div>${H.renderRichText(item.e)}</div>
            </div>
          `
              : ""
          }

          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:20px;flex-wrap:wrap;gap:10px">
            <span class="muted-sm">Klávesy: <kbd>A</kbd><kbd>B</kbd><kbd>C</kbd> / <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> • <kbd>Enter</kbd> ďalej</span>
            <div style="display:flex;gap:8px">
              ${
                qz.feedbackMode === "end" && qz.index > 0
                  ? `<button class="btn btn-secondary" id="btnPrevQuizQ">← Predošlá</button>`
                  : ""
              }
              ${
                qz.feedbackMode === "end"
                  ? qz.index < total - 1
                    ? `<button class="btn btn-secondary" id="btnNextQuizQ">Ďalšia →</button>`
                    : `<button class="btn btn-primary" id="btnFinishQuizNow">Vyhodnotiť test ✓</button>`
                  : item.answered
                  ? `<button class="btn btn-primary" id="btnNextQuizQ">${
                      qz.index === total - 1 ? "Vyhodnotiť kvíz →" : "Ďalšia otázka →"
                    }</button>`
                  : ""
              }
              ${
                qz.feedbackMode === "end" && qz.index < total - 1 && answeredCount === total
                  ? `<button class="btn btn-primary" id="btnFinishQuizNow">Odovzdať test ✓</button>`
                  : ""
              }
            </div>
          </div>
        </div>
      </div>
    `;

    root.innerHTML = html;

    document.getElementById("btnAbortQuiz").onclick = () => {
      if (answeredCount > 0 && confirm("Chceš test rovno vyhodnotiť z doterajších odpovedí? (Zrušiť = návrat bez vyhodnotenia)")) {
        finishQuiz();
      } else {
        stopTimer();
        STATE.quiz = null;
        STATE.view = "home";
        render();
      }
    };

    document.getElementById("btnUseJoker")?.addEventListener("click", () => {
      if (u.jokers <= 0 || item.answered) return;
      const wrongIndices = [0, 1, 2].filter((i) => i !== item.correctIdx && !item.eliminated.includes(i));
      if (!wrongIndices.length) return;
      u.jokers -= 1;
      H.saveStore();
      item.eliminated.push(wrongIndices[Math.floor(Math.random() * wrongIndices.length)]);
      render();
    });

    root.querySelectorAll("[data-qopt]").forEach((btn) => {
      btn.onclick = () => chooseQuizOption(Number(btn.dataset.qopt));
    });

    document.getElementById("btnPrevQuizQ")?.addEventListener("click", () => {
      qz.index -= 1;
      qz.items[qz.index].shownAt = Date.now();
      render();
    });
    document.getElementById("btnNextQuizQ")?.addEventListener("click", () => nextQuizQuestion());
    document.getElementById("btnFinishQuizNow")?.addEventListener("click", () => finishQuiz());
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
        const speedBonus = item.timeMs <= 8000 ? 5 : 0;
        const comboBonus = Math.min(15, Math.floor(qz.combo / 3) * 3);
        qz.xpEarned += H.awardXp(15 + speedBonus + comboBonus, speedBonus ? "Rýchla správna odpoveď!" : "");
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
      }, 160);
    }
  }

  function nextQuizQuestion() {
    const qz = STATE.quiz;
    if (!qz) return;
    if (qz.index < qz.items.length - 1) {
      qz.index += 1;
      qz.items[qz.index].shownAt = Date.now();
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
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

    // Completion & milestone bonuses
    if (total >= 10 && pct === 100) {
      H.unlockAchievement("perfect_quiz");
      qz.xpEarned += H.awardXp(50, "100 % Bezchybný kvíz!");
    }
    if (total >= 10 && pct >= 80 && qz.elapsedSec > 0 && avgSec < 7) {
      H.unlockAchievement("speed_demon");
    }
    if (qz.isExam40 || total === 40) {
      u.zim.exams40Completed = (u.zim.exams40Completed || 0) + 1;
      if (pct >= 51) {
        H.unlockAchievement("exam40_pass");
        qz.xpEarned += H.awardXp(100, "Úspešný 40-otázkový test!");
      }
      if (pct >= 91) {
        H.unlockAchievement("exam40_ace");
      }
    }

    const gradeInfo = H.getTukeGrade(pct);
    const now = new Date();
    const dateStr = `${now.getDate()}.${now.getMonth() + 1}.${now.getFullYear()} ${String(now.getHours()).padStart(
      2,
      "0"
    )}:${String(now.getMinutes()).padStart(2, "0")}`;

    u.zim.history.unshift({
      date: dateStr,
      title: qz.title,
      correct,
      total,
      pct,
      grade: gradeInfo.grade,
      elapsedSec: qz.elapsedSec,
    });
    u.zim.history = u.zim.history.slice(0, 60);
    H.saveStore();

    qz.summary = { correct, total, pct, avgSec, gradeInfo };
    STATE.view = "quiz_result";
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderQuizResult(root) {
    const qz = STATE.quiz;
    const { correct, total, pct, avgSec, gradeInfo } = qz.summary;
    const missed = qz.items.filter((x) => !(x.answered && x.isCorrect));
    const is40 = total === 40 || qz.isExam40;

    let html = `
      <div class="study-shell">
        <div class="q-card" style="margin-bottom:20px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:20px">
            <div>
              <span class="mode-tag">${qz.timedOut ? "⏰ Čas vypršal" : "✅ Výsledok testu"} • ${H.escapeHtml(qz.title)}</span>
              <h2 style="font-size:26px;margin-top:8px">
                Úspešnosť: <span style="color:${gradeInfo.color}">${pct} %</span>
                • Známka: <span style="color:${gradeInfo.color}">${gradeInfo.label}</span>
              </h2>
              <p style="font-size:14.5px;color:var(--text-sec);margin-top:6px">
                Správne <strong>${correct} z ${total}</strong>
                ${is40 ? ` • Skúškové body: <strong>${correct * 2} / 80 b</strong>` : ""}
                ${qz.elapsedSec > 0 ? ` • Čas: <strong>${fmtTime(qz.elapsedSec)}</strong> (${avgSec} s/otázku)` : ""}
                • Získané: <strong style="color:var(--primary)">+${qz.xpEarned} XP</strong>
              </p>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:10px">
              ${
                missed.length > 0
                  ? `<button class="btn btn-primary" id="btnRetryMissedQuiz">🔁 Opakovať chyby (${missed.length})</button>`
                  : ""
              }
              <button class="btn btn-secondary" id="btnQuizBackHome">🏠 Prehľad ZIM</button>
            </div>
          </div>
        </div>

        <h3 style="margin-bottom:12px;font-size:16px">Podrobný rozbor otázok (chyby sú zobrazené ako prvé):</h3>
        <div style="display:flex;flex-direction:column;gap:12px">
          ${[...missed, ...qz.items.filter((x) => x.answered && x.isCorrect)]
            .map((it) => {
              const ok = it.answered && it.isCorrect;
              const cat = getCat(it.c);
              return `
                <div class="q-card" style="padding:18px 20px;border-left:4px solid ${
                  ok ? "var(--success)" : "var(--danger)"
                }">
                  <div style="display:flex;justify-content:space-between;margin-bottom:6px">
                    <span class="muted-sm" style="font-weight:700">${cat.icon} Téma ${H.escapeHtml(cat.num)}: ${H.escapeHtml(
                cat.title
              )}</span>
                    <span style="font-weight:800;font-size:12.5px;color:${ok ? "var(--success)" : "var(--danger)"}">
                      ${ok ? "✓ Správne" : "✗ Chyba"}
                    </span>
                  </div>
                  <div style="font-weight:700;font-size:15.5px;margin-bottom:10px">${H.renderRichText(it.q)}</div>
                  ${
                    !ok
                      ? `<div style="font-size:13.8px;color:var(--danger);margin-bottom:4px"><strong>Tvoja voľba:</strong> ${
                          it.choice !== null ? H.renderRichText(it.options[it.choice]) : "— nezodpovedané —"
                        }</div>`
                      : ""
                  }
                  <div style="font-size:13.8px;color:var(--success);margin-bottom:8px"><strong>Správna odpoveď:</strong> ${H.renderRichText(
                    it.options[it.correctIdx]
                  )}</div>
                  <div class="muted-sm" style="font-size:13.5px;line-height:1.55">${H.renderRichText(it.e)}</div>
                </div>
              `;
            })
            .join("")}
        </div>
      </div>
    `;

    root.innerHTML = html;

    document.getElementById("btnQuizBackHome").onclick = () => {
      STATE.quiz = null;
      STATE.view = "home";
      render();
    };
    document.getElementById("btnRetryMissedQuiz")?.addEventListener("click", () => {
      const rawMissed = missed.map((m) => DATA.questions.find((q) => q.id === m.id)).filter(Boolean);
      launchQuizWithPool(rawMissed, `Opakovanie chýb (${rawMissed.length})`, "stopwatch", "instant", false);
    });
  }

  /* -------------------- 3. FLASHCARDS (3D KARTIČKY) -------------------- */
  function initFlashcardsDeck() {
    const u = H.getActiveUser();
    let pool = DATA.questions.filter((q) => STATE.fcCat === "all" || q.c === STATE.fcCat);
    if (STATE.fcFilter === "unmastered") {
      pool = pool.filter((q) => !(u.zim.items[q.id]?.lastOk && u.zim.items[q.id]?.ok > 0));
    } else if (STATE.fcFilter === "weak") {
      pool = pool.filter((q) => {
        const r = u.zim.items[q.id];
        return r && (!r.lastOk || r.fail > 0);
      });
    }
    STATE.fcDeck = shuffle(pool);
    STATE.fcIndex = 0;
    STATE.fcFlipped = false;
  }

  function renderFlashcards(root) {
    if (!STATE.fcDeck.length && STATE.fcFilter === "all" && STATE.fcCat === "all") {
      initFlashcardsDeck();
    }
    const deck = STATE.fcDeck;
    const card = deck[STATE.fcIndex] || null;

    let html = `
      <div class="study-shell">
        <div class="toolbar-card">
          <div class="controls-wrap">
            <span style="font-weight:800;font-size:15px">🃏 3D Flashcards</span>
            <select class="inp-select" id="fcCatSel">
              <option value="all" ${STATE.fcCat === "all" ? "selected" : ""}>Všetky témy 1–12 (${DATA.questions.length})</option>
              ${DATA.categories
                .map(
                  (c) =>
                    `<option value="${c.id}" ${STATE.fcCat === c.id ? "selected" : ""}>${c.num}. ${H.escapeHtml(
                      c.title
                    )}</option>`
                )
                .join("")}
            </select>
            <select class="inp-select" id="fcFilterSel">
              <option value="all" ${STATE.fcFilter === "all" ? "selected" : ""}>Všetky kartičky v okruhu</option>
              <option value="unmastered" ${STATE.fcFilter === "unmastered" ? "selected" : ""}>Iba ešte neovládané</option>
              <option value="weak" ${STATE.fcFilter === "weak" ? "selected" : ""}>🔴 Iba problémové (s chybou)</option>
            </select>
          </div>
          <button class="btn btn-secondary btn-sm" id="fcShuffleBtn">🔀 Premiešať balíček</button>
        </div>
    `;

    if (!card) {
      html += `
        <div class="q-card" style="text-align:center;padding:42px">
          <div style="font-size:42px;margin-bottom:10px">🎉</div>
          <h3>V tomto filtri už nemáš žiadne kartičky!</h3>
          <p class="muted-sm" style="margin:8px 0 18px">Prepni filter na „Všetky kartičky“ alebo vyber inú tému.</p>
          <button class="btn btn-primary" id="fcResetAllBtn">Zobraziť všetky kartičky</button>
        </div>
      </div>`;
      root.innerHTML = html;
      bindFcToolbar();
      document.getElementById("fcResetAllBtn").onclick = () => {
        STATE.fcFilter = "all";
        initFlashcardsDeck();
        render();
      };
      return;
    }

    const cat = getCat(card.c);
    const correctAnswer = card.o[card.a];

    html += `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
          <span class="rank-badge">${cat.icon} Téma ${H.escapeHtml(cat.num)}: ${H.escapeHtml(cat.title)}</span>
          <span class="muted-sm" style="font-weight:800">Kartička ${STATE.fcIndex + 1} / ${deck.length}</span>
        </div>

        <div class="flashcard-scene" id="fcScene" title="Klikni alebo stlač Medzerník pre otočenie">
          <div class="flashcard-inner ${STATE.fcFlipped ? "is-flipped" : ""}" id="fcInner">
            <div class="flashcard-face flashcard-front">
              <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-muted);font-weight:700">
                <span>OTÁZKA</span>
                <span>Klikni / <kbd>Space</kbd> pre otočenie ↻</span>
              </div>
              <div class="fc-center-text">${H.renderRichText(card.q)}</div>
              <div style="text-align:center;font-size:12.5px;color:var(--primary);font-weight:700">
                Skús si najprv odpovedať v hlave a potom kartičku otoč
              </div>
            </div>

            <div class="flashcard-face flashcard-back">
              <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--primary);font-weight:800">
                <span>SPRÁVNA ODPOVEĎ &amp; VYSVETLENIE</span>
                <span>Klikni pre otočenie späť ↺</span>
              </div>
              <div style="margin:auto 0;padding:10px 0">
                <div class="fc-answer-main">✓ ${H.renderRichText(correctAnswer)}</div>
                <div style="font-size:14.5px;color:var(--text-sec);line-height:1.6">${H.renderRichText(card.e)}</div>
              </div>
              <div class="muted-sm" style="text-align:center">Ohodnoť dole ako dobre si odpoveď vedel (1 / 2 / 3)</div>
            </div>
          </div>
        </div>

        <div class="fc-rate-grid">
          <button class="btn btn-danger" style="padding:12px" id="fcRateBad">
            ❌ Nevedel som (+3 XP • zopakovať) <kbd>1</kbd>
          </button>
          <button class="btn btn-secondary" style="padding:12px" id="fcRateMid">
            🤔 Váhal som (+8 XP) <kbd>2</kbd>
          </button>
          <button class="btn btn-success" style="padding:12px" id="fcRateGood">
            ✅ Vedel som s istotou (+14 XP) <kbd>3</kbd>
          </button>
        </div>

        <div style="display:flex;justify-content:space-between;margin-top:14px">
          <button class="btn btn-ghost btn-sm" id="fcPrevBtn" ${STATE.fcIndex === 0 ? "disabled" : ""}>← Predošlá kartička</button>
          <button class="btn btn-ghost btn-sm" id="fcSkipBtn">Preskočiť ďalej →</button>
        </div>
      </div>
    `;

    root.innerHTML = html;
    bindFcToolbar();

    document.getElementById("fcScene").onclick = () => {
      STATE.fcFlipped = !STATE.fcFlipped;
      document.getElementById("fcInner")?.classList.toggle("is-flipped", STATE.fcFlipped);
    };

    document.getElementById("fcRateBad").onclick = () => rateFlashcard("bad");
    document.getElementById("fcRateMid").onclick = () => rateFlashcard("mid");
    document.getElementById("fcRateGood").onclick = () => rateFlashcard("good");
    document.getElementById("fcPrevBtn").onclick = () => {
      if (STATE.fcIndex > 0) {
        STATE.fcIndex -= 1;
        STATE.fcFlipped = false;
        render();
      }
    };
    document.getElementById("fcSkipBtn").onclick = () => {
      STATE.fcIndex = (STATE.fcIndex + 1) % deck.length;
      STATE.fcFlipped = false;
      render();
    };
  }

  function bindFcToolbar() {
    document.getElementById("fcCatSel")?.addEventListener("change", (e) => {
      STATE.fcCat = e.target.value;
      initFlashcardsDeck();
      render();
    });
    document.getElementById("fcFilterSel")?.addEventListener("change", (e) => {
      STATE.fcFilter = e.target.value;
      initFlashcardsDeck();
      render();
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
      H.awardXp(14, "Flashcard zvládnutá");
    } else if (rating === "mid") {
      H.awardXp(8, "Flashcard zopakovaná");
    } else {
      H.playSound("bad");
      H.recordQuestionAttempt("zim", card.id, false, 0, 0);
      H.awardXp(3, "");
      // Re-insert 4 positions ahead so user practices it again soon!
      const insertAt = Math.min(STATE.fcDeck.length, STATE.fcIndex + 4);
      STATE.fcDeck.splice(insertAt, 0, card);
    }

    if (STATE.fcIndex < STATE.fcDeck.length - 1) {
      STATE.fcIndex += 1;
    } else {
      initFlashcardsDeck();
      H.showToast("🎉 Prešiel si celý balíček! Kartičky boli znova premiešané.");
    }
    STATE.fcFlipped = false;
    render();
  }

  /* -------------------- 4. INFINITE RUN (SURVIVAL & ZEN) -------------------- */
  function pickNextInfiniteQuestion(catFilter, lastId) {
    const u = H.getActiveUser();
    let pool = DATA.questions.filter((q) => (catFilter === "all" || q.c === catFilter) && q.id !== lastId);
    if (!pool.length) pool = DATA.questions;
    // Smart weighting: weak/unseen questions get 2.5x higher chance!
    const weighted = [];
    for (const q of pool) {
      const rec = u.zim.items[q.id];
      const weight = !rec ? 2 : !rec.lastOk ? 3 : 1;
      for (let i = 0; i < weight; i++) weighted.push(q);
    }
    const chosen = weighted[Math.floor(Math.random() * weighted.length)];
    return prepareMcq(chosen);
  }

  function startInfiniteRun() {
    STATE.infRun = {
      mode: STATE.infConfigMode, // 'survival' | 'zen'
      cat: STATE.infCat,
      lives: STATE.infConfigMode === "survival" ? 3 : 999,
      score: 0,
      answered: 0,
      combo: 0,
      maxCombo: 0,
      xpEarned: 0,
      over: false,
      current: pickNextInfiniteQuestion(STATE.infCat, null),
    };
    render();
  }

  function getComboMult(combo) {
    if (combo >= 30) return 4;
    if (combo >= 18) return 3;
    if (combo >= 10) return 2;
    if (combo >= 5) return 1.5;
    return 1;
  }

  function renderInfinite(root) {
    const u = H.getActiveUser();
    const run = STATE.infRun;

    if (!run) {
      root.innerHTML = `
        <div class="study-shell">
          <div class="q-card" style="text-align:center;padding:34px 28px">
            <div style="font-size:46px;margin-bottom:8px">♾️</div>
            <h2 style="font-size:24px;margin-bottom:8px">Infinite Run — Nekonečný beh otázok</h2>
            <p class="muted-sm" style="max-width:560px;margin:0 auto 22px;font-size:14px">
              Nekonečný prúd teoretických A/B/C otázok zo ZIM. Každá séria správnych odpovedí zvyšuje tvoj
              <strong>Combo násobič (1x → 1.5x → 2x → 3x → 4x XP)</strong>! Inteligentný výber častejšie podhadzuje otázky, ktoré ti nejdú.
            </p>

            <div style="display:flex;justify-content:center;gap:14px;flex-wrap:wrap;margin-bottom:22px">
              <div class="kpi-box" style="min-width:170px">
                <div class="muted-sm">Osobný rekord behu</div>
                <div class="kpi-val" style="color:var(--primary)">🏆 ${u.zim.bestInfinite || 0}</div>
              </div>
              <div class="kpi-box" style="min-width:170px">
                <div class="muted-sm">Najvyššie Combo</div>
                <div class="kpi-val" style="color:var(--warning)">🔥 ${u.zim.bestCombo || 0}x</div>
              </div>
              <div class="kpi-box" style="min-width:170px">
                <div class="muted-sm">Dostupné Žolíky 50:50</div>
                <div class="kpi-val">🃏 ${u.jokers}</div>
              </div>
            </div>

            <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin-bottom:22px">
              <select class="inp-select" id="infModeSel">
                <option value="survival" ${STATE.infConfigMode === "survival" ? "selected" : ""}>❤️❤️❤️ Survival režim (3 životy — hráš o rekord!)</option>
                <option value="zen" ${STATE.infConfigMode === "zen" ? "selected" : ""}>🧘 Zen Nekonečný beh (bez straty životov)</option>
              </select>
              <select class="inp-select" id="infCatSel">
                <option value="all" ${STATE.infCat === "all" ? "selected" : ""}>Všetky témy 1–12</option>
                ${DATA.categories
                  .map(
                    (c) =>
                      `<option value="${c.id}" ${STATE.infCat === c.id ? "selected" : ""}>${c.num}. ${H.escapeHtml(
                        c.title
                      )}</option>`
                  )
                  .join("")}
              </select>
            </div>

            <button class="btn btn-primary" style="padding:13px 32px;font-size:16px" id="btnStartInf">
              🚀 Odštartovať Infinite Run
            </button>
          </div>
        </div>
      `;
      document.getElementById("infModeSel").onchange = (e) => (STATE.infConfigMode = e.target.value);
      document.getElementById("infCatSel").onchange = (e) => (STATE.infCat = e.target.value);
      document.getElementById("btnStartInf").onclick = () => startInfiniteRun();
      return;
    }

    if (run.over) {
      root.innerHTML = `
        <div class="study-shell">
          <div class="q-card" style="text-align:center;padding:36px 28px">
            <div style="font-size:48px;margin-bottom:8px">${run.score >= (u.zim.bestInfinite || 0) && run.score > 0 ? "🏆" : "⚡"}</div>
            <span class="mode-tag">Koniec Infinite Runu</span>
            <h2 style="font-size:28px;margin:10px 0 6px">Skóre behu: <span style="color:var(--primary)">${run.score}</span> správnych</h2>
            <p style="font-size:15px;color:var(--text-sec);margin-bottom:22px">
              Max Combo: <strong>🔥 ${run.maxCombo}x</strong> • Získané XP: <strong style="color:var(--success)">+${run.xpEarned} XP</strong>
              • Osobný rekord: <strong>${u.zim.bestInfinite || 0}</strong>
            </p>
            <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap">
              <button class="btn btn-primary" id="btnRestartInf">🔄 Hrať znova</button>
              <button class="btn btn-secondary" id="btnExitInf">🏠 Späť na prehľad</button>
            </div>
          </div>
        </div>
      `;
      document.getElementById("btnRestartInf").onclick = () => startInfiniteRun();
      document.getElementById("btnExitInf").onclick = () => {
        STATE.infRun = null;
        STATE.view = "home";
        render();
      };
      return;
    }

    const item = run.current;
    const cat = getCat(item.c);
    const mult = getComboMult(run.combo);
    const letters = ["A", "B", "C"];

    root.innerHTML = `
      <div class="study-shell">
        <div class="hud-bar">
          <div style="display:flex;align-items:center;gap:10px">
            <button class="btn btn-ghost btn-sm" id="btnCashOutInf">🏁 Ukončiť a zapísať beh</button>
          </div>
          <div class="hud-chips">
            ${
              !item.answered && item.eliminated.length === 0
                ? `<button class="btn btn-secondary btn-sm" id="btnInfJoker" ${u.jokers <= 0 ? "disabled" : ""}>🃏 50:50 (${u.jokers})</button>`
                : ""
            }
            ${
              run.mode === "survival"
                ? `<span class="hud-chip">${"❤️".repeat(run.lives)}${"🖤".repeat(Math.max(0, 3 - run.lives))}</span>`
                : `<span class="hud-chip">♾️ Zen mód</span>`
            }
            <span class="hud-chip ${run.combo >= 5 ? "combo-hot" : ""}">🔥 Combo ${run.combo} (${mult}x XP)</span>
            <span class="hud-chip" style="border-color:var(--primary);color:var(--primary)">Skóre: ${run.score}</span>
          </div>
        </div>

        <div class="q-card">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span class="rank-badge">${cat.icon} Téma ${H.escapeHtml(cat.num)}: ${H.escapeHtml(cat.title)}</span>
            <span class="muted-sm" style="font-weight:800">+${run.xpEarned} XP v tomto behu</span>
          </div>

          <div class="q-text">${H.renderRichText(item.q)}</div>

          <div class="options-list">
            ${item.options
              .map((opt, idx) => {
                let cls = "opt-btn";
                let badge = letters[idx];
                if (item.eliminated.includes(idx)) cls += " eliminated";
                if (item.answered) {
                  if (idx === item.correctIdx) {
                    cls += " correct";
                    badge = "✓";
                  } else if (idx === item.choice) {
                    cls += " wrong";
                    badge = "✗";
                  }
                }
                return `
                  <button class="${cls}" data-infopt="${idx}" ${item.answered ? "disabled" : ""}>
                    <span class="opt-letter">${badge}</span>
                    <span>${H.renderRichText(opt)}</span>
                  </button>
                `;
              })
              .join("")}
          </div>

          ${
            item.answered
              ? `
            <div class="explain-box ${item.isCorrect ? "ok" : "bad"}">
              <div style="font-weight:800;margin-bottom:6px;color:${
                item.isCorrect ? "var(--success)" : "var(--danger)"
              }">
                ${item.isCorrect ? `✓ Správne! (+${Math.round(14 * mult)} XP)` : `✗ Chyba! Správna odpoveď je ${letters[item.correctIdx]}`}
              </div>
              <div>${H.renderRichText(item.e)}</div>
            </div>
            <div style="display:flex;justify-content:flex-end;margin-top:16px">
              <button class="btn btn-primary" id="btnNextInfQ">
                ${run.mode === "survival" && run.lives <= 0 ? "Zobraziť zhrnutie behu →" : "Ďalšia otázka → (Enter)"}
              </button>
            </div>
          `
              : `<div class="muted-sm" style="margin-top:16px">Klávesy: <kbd>A</kbd>–<kbd>C</kbd> alebo <kbd>1</kbd>–<kbd>3</kbd> • <kbd>Enter</kbd> ďalšia</div>`
          }
        </div>
      </div>
    `;

    document.getElementById("btnCashOutInf").onclick = () => endInfiniteRun();
    document.getElementById("btnInfJoker")?.addEventListener("click", () => {
      if (u.jokers <= 0 || item.answered) return;
      const wrongs = [0, 1, 2].filter((i) => i !== item.correctIdx && !item.eliminated.includes(i));
      if (!wrongs.length) return;
      u.jokers -= 1;
      H.saveStore();
      item.eliminated.push(wrongs[Math.floor(Math.random() * wrongs.length)]);
      render();
    });

    root.querySelectorAll("[data-infopt]").forEach((btn) => {
      btn.onclick = () => answerInfinite(Number(btn.dataset.infopt));
    });

    document.getElementById("btnNextInfQ")?.addEventListener("click", () => advanceInfinite());
  }

  function answerInfinite(idx) {
    const run = STATE.infRun;
    if (!run || run.over || run.current.answered) return;
    const item = run.current;
    if (item.eliminated.includes(idx)) return;

    item.choice = idx;
    item.answered = true;
    item.isCorrect = idx === item.correctIdx;
    run.answered += 1;

    const u = H.getActiveUser();
    if (item.isCorrect) {
      run.score += 1;
      run.combo += 1;
      run.maxCombo = Math.max(run.maxCombo, run.combo);
      const mult = getComboMult(run.combo);
      H.playSound("ok");
      run.xpEarned += H.awardXp(Math.round(14 * mult), run.combo >= 5 ? `${mult}x Combo!` : "");
      if (run.score > (u.zim.bestInfinite || 0)) {
        u.zim.bestInfinite = run.score;
        H.saveStore();
      }
      if (run.score >= 30) H.unlockAchievement("inf_30");
      if (run.score >= 75) H.unlockAchievement("inf_75");
    } else {
      run.combo = 0;
      H.playSound("bad");
      if (run.mode === "survival") {
        run.lives -= 1;
      }
    }
    H.recordQuestionAttempt("zim", item.id, item.isCorrect, Date.now() - item.shownAt, run.combo);
    render();
  }

  function advanceInfinite() {
    const run = STATE.infRun;
    if (!run) return;
    if (run.mode === "survival" && run.lives <= 0) {
      endInfiniteRun();
      return;
    }
    run.current = pickNextInfiniteQuestion(run.cat, run.current.id);
    render();
  }

  function endInfiniteRun() {
    if (!STATE.infRun) return;
    const u = H.getActiveUser();
    if (STATE.infRun.score > (u.zim.bestInfinite || 0)) {
      u.zim.bestInfinite = STATE.infRun.score;
      H.saveStore();
    }
    STATE.infRun.over = true;
    render();
  }

  /* -------------------- 5. USER PROGRESS ANALYTICS ("ČO MI IDE A ČO NIE") -------------------- */
  function renderProgress(root) {
    const u = H.getActiveUser();
    const topicRows = DATA.categories.map((cat) => ({
      cat,
      st: getUserTopicStats(u, cat.id),
    }));

    const strongTopics = topicRows.filter((r) => r.st.seen > 0 && r.st.accuracy >= 80);
    const weakTopics = topicRows.filter((r) => r.st.seen > 0 && r.st.accuracy < 65);
    const weakQs = getWeakQuestions(u).sort((a, b) => {
      const ra = u.zim.items[a.id];
      const rb = u.zim.items[b.id];
      return (rb?.fail || 0) - (ra?.fail || 0);
    });

    const totalMastered = DATA.questions.filter((q) => u.zim.items[q.id]?.lastOk && u.zim.items[q.id]?.ok > 0).length;
    const allUsers = H.STORE.users.slice().sort((a, b) => b.xp - a.xp);

    let html = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px">
        <div>
          <h2 style="font-size:21px">📊 Detailný Progress používateľa: ${u.avatar} ${H.escapeHtml(u.name)}</h2>
          <p class="muted-sm">Prehľad silných tém, slabých miest, problémových otázok a rebríček všetkých profilov.</p>
        </div>
        <div style="display:flex;gap:8px">
          <button class="btn btn-secondary btn-sm" id="btnSwitchProfFromStats">👥 Prepnúť používateľa</button>
          ${
            weakQs.length > 0
              ? `<button class="btn btn-primary btn-sm" id="btnTrainWeakFromStats">🎯 Precvičiť moje slabé otázky (${weakQs.length})</button>`
              : ""
          }
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-box">
          <div class="muted-sm">Ovládané otázky ZIM</div>
          <div class="kpi-val" style="color:var(--primary)">${totalMastered} / ${DATA.questions.length}</div>
        </div>
        <div class="kpi-box">
          <div class="muted-sm">Silné témy (≥ 80 %)</div>
          <div class="kpi-val" style="color:var(--success)">🟢 ${strongTopics.length}</div>
        </div>
        <div class="kpi-box">
          <div class="muted-sm">Problémové otázky</div>
          <div class="kpi-val" style="color:var(--danger)">🔴 ${weakQs.length}</div>
        </div>
        <div class="kpi-box">
          <div class="muted-sm">Infinite Run Rekord</div>
          <div class="kpi-val" style="color:var(--warning)">♾️ ${u.zim.bestInfinite || 0}</div>
        </div>
      </div>

      <div class="q-card" style="margin-bottom:20px;padding:20px 22px">
        <h3 style="font-size:16.5px;margin-bottom:12px">🧭 Analýza po témach (1. – 12.): Čo ti ide a čo nie</h3>
        <div>
          ${topicRows
            .map(({ cat, st }) => {
              const accText = st.accuracy !== null ? `${st.accuracy} % úspešnosť` : "Zatiaľ netrénované";
              return `
                <div class="row-item" style="flex-wrap:wrap">
                  <div style="min-width:240px;flex:1">
                    <div style="font-weight:700;font-size:14.5px">${cat.icon} ${H.escapeHtml(cat.num)}. ${H.escapeHtml(
                cat.title
              )}</div>
                    <div class="muted-sm">Ovládané ${st.mastered}/${st.total} • ${accText}${
                st.weakCount > 0 ? ` • ${st.weakCount} chýb` : ""
              }</div>
                  </div>
                  <div style="display:flex;align-items:center;gap:10px">
                    <span class="strength-pill ${st.status.cls}">${st.status.label}</span>
                    <button class="btn btn-secondary btn-sm" data-traincat="${cat.id}">Trénovať →</button>
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:18px;margin-bottom:20px">
        <div class="q-card" style="padding:20px 22px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
            <h3 style="font-size:16px">🔴 Otázky, ktoré ti robia problém (${weakQs.length})</h3>
            ${
              weakQs.length > 0
                ? `<button class="btn btn-ghost btn-sm" id="btnFcWeak">🃏 Ako Flashcards</button>`
                : ""
            }
          </div>
          ${
            weakQs.length === 0
              ? `<p class="muted-sm">Momentálne nemáš žiadne otázky s neopravenou chybou. Parádna práca!</p>`
              : weakQs
                  .slice(0, 12)
                  .map((q) => {
                    const rec = u.zim.items[q.id];
                    const cat = getCat(q.c);
                    return `
                      <div class="row-item" style="flex-direction:column;align-items:flex-start;gap:4px">
                        <div style="display:flex;justify-content:space-between;width:100%;font-size:11.5px">
                          <span style="color:var(--primary);font-weight:700">${cat.icon} Téma ${cat.num}</span>
                          <span style="color:var(--danger);font-weight:700">Chyby: ${rec.fail}× (Správne: ${rec.ok}×)</span>
                        </div>
                        <div style="font-size:13.8px;font-weight:600">${H.renderRichText(q.q)}</div>
                        <div style="font-size:12.8px;color:var(--success)">✓ ${H.renderRichText(q.o[q.a])}</div>
                      </div>
                    `;
                  })
                  .join("")
          }
        </div>

        <div>
          <div class="q-card" style="padding:20px 22px;margin-bottom:18px">
            <h3 style="font-size:16px;margin-bottom:12px">🏅 Rebríček používateľov na tomto zariadení</h3>
            ${allUsers
              .map((usr, i) => {
                const info = H.getLevelInfo(usr.xp);
                const kn = Object.values(usr.zim?.items || {}).filter((m) => m.lastOk && m.ok > 0).length;
                return `
                  <div class="row-item">
                    <div style="display:flex;align-items:center;gap:10px">
                      <span style="font-weight:800;width:22px">${i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1 + "."}</span>
                      <span style="font-size:20px">${usr.avatar}</span>
                      <div>
                        <div style="font-weight:700;font-size:14px">${H.escapeHtml(usr.name)}</div>
                        <div class="muted-sm">Lv. ${info.level} • Ovládané: ${kn}/${DATA.questions.length} • Inf: ${
                  usr.zim?.bestInfinite || 0
                }</div>
                      </div>
                    </div>
                    <span style="font-weight:800;color:var(--primary)">${usr.xp} XP</span>
                  </div>
                `;
              })
              .join("")}
          </div>

          <div class="q-card" style="padding:20px 22px">
            <h3 style="font-size:16px;margin-bottom:12px">📜 Posledné dokončené kvízy a 40-otázkové testy</h3>
            ${
              !u.zim.history.length
                ? `<p class="muted-sm">Zatiaľ žiadne dokončené kvízy.</p>`
                : u.zim.history
                    .slice(0, 10)
                    .map(
                      (h) => `
                  <div class="row-item">
                    <div>
                      <div style="font-weight:700;font-size:13.8px">${H.escapeHtml(h.title)}</div>
                      <div class="muted-sm">${H.escapeHtml(h.date)} ${
                        h.elapsedSec ? "• ⏱ " + fmtTime(h.elapsedSec) : ""
                      }</div>
                    </div>
                    <div style="text-align:right">
                      <div style="font-weight:800;color:${h.pct >= 71 ? "var(--success)" : h.pct >= 51 ? "var(--warning)" : "var(--danger)"}">
                        ${h.correct}/${h.total} (${h.pct} %) • ${h.grade}
                      </div>
                    </div>
                  </div>
                `
                    )
                    .join("")
            }
          </div>
        </div>
      </div>
    `;

    root.innerHTML = html;

    document.getElementById("btnSwitchProfFromStats").onclick = () => H.openProfileModal(render);
    document.getElementById("btnTrainWeakFromStats")?.addEventListener("click", () => {
      launchQuizWithPool(weakQs, "Oprava mojich slabých otázok", "stopwatch", "instant", false);
    });
    document.getElementById("btnFcWeak")?.addEventListener("click", () => {
      STATE.fcCat = "all";
      STATE.fcFilter = "weak";
      initFlashcardsDeck();
      STATE.view = "flashcards";
      render();
    });
    root.querySelectorAll("[data-traincat]").forEach((b) => {
      b.onclick = () => {
        const cid = b.dataset.traincat;
        const cat = getCat(cid);
        launchQuizWithPool(
          DATA.questions.filter((q) => q.c === cid),
          `Téma ${cat.num}: ${cat.title}`,
          "stopwatch",
          "instant",
          false
        );
      };
    });
  }

  /* -------------------- 6. REWARDS, LEVELING & ACHIEVEMENTS -------------------- */
  function renderRewards(root) {
    const u = H.getActiveUser();
    const lv = H.getLevelInfo(u.xp);
    const unlockedCount = Object.keys(u.achievements).length;

    let html = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px">
        <div>
          <h2 style="font-size:21px">🏆 Odmeny, Levelovanie &amp; Achievementy</h2>
          <p class="muted-sm">Za učenie získavaš XP na vyšší inžiniersky titul a 💎 Kryštály na odomykanie odmien.</p>
        </div>
        <div class="hud-chips">
          <span class="hud-chip" style="border-color:var(--primary);color:var(--primary)">💎 ${u.crystals} Kryštálov</span>
          <span class="hud-chip">🃏 ${u.jokers} Žolíkov 50:50</span>
        </div>
      </div>

      <div class="q-card" style="padding:20px 22px;margin-bottom:20px">
        <h3 style="font-size:16.5px;margin-bottom:12px">🛒 Obchod odmien (vymeň nazbierané 💎 Kryštály)</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px;margin-bottom:16px">
          <div class="quest-row" style="padding:12px 14px">
            <div>
              <div style="font-weight:800">🃏 Žolík 50:50 (+1 ks)</div>
              <div class="muted-sm">Škrtne nesprávnu možnosť v Kvíze alebo Survival behu</div>
            </div>
            <button class="btn btn-primary btn-sm" id="buyJokerBtn" ${u.crystals < 15 ? "disabled" : ""}>15 💎</button>
          </div>

          <div class="quest-row" style="padding:12px 14px">
            <div>
              <div style="font-weight:800">⚡ 2x XP Boost (15 minút)</div>
              <div class="muted-sm">${H.isBoostActive(u) ? "Aktuálne AKTÍVNY!" : "Zdvojnásobí všetky získané XP na 15 min"}</div>
            </div>
            <button class="btn btn-primary btn-sm" id="buyBoostBtn" ${u.crystals < 30 || H.isBoostActive(u) ? "disabled" : ""}>30 💎</button>
          </div>
        </div>

        <div style="font-weight:700;font-size:13.5px;margin-bottom:10px">🎨 Odomykateľné farebné témy rozhrania:</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px">
          ${H.SHOP_THEMES.map((th) => {
            const owned = u.unlockedThemes.includes(th.id);
            const equipped = u.equippedTheme === th.id;
            return `
              <div class="quest-row" style="padding:11px 14px;${
                equipped ? "border-color:var(--primary);background:var(--primary-soft)" : ""
              }">
                <div style="display:flex;align-items:center;gap:10px">
                  <span style="width:18px;height:18px;border-radius:50%;background:${th.color};display:inline-block"></span>
                  <span style="font-weight:700;font-size:13.5px">${H.escapeHtml(th.name)}</span>
                </div>
                ${
                  equipped
                    ? `<span class="muted-sm" style="font-weight:800;color:var(--primary)">Používa sa ✓</span>`
                    : owned
                    ? `<button class="btn btn-secondary btn-sm" data-equiptheme="${th.id}">Aktivovať</button>`
                    : `<button class="btn btn-primary btn-sm" data-buytheme="${th.id}" ${
                        u.crystals < th.cost ? "disabled" : ""
                      }>${th.cost} 💎</button>`
                }
              </div>
            `;
          }).join("")}
        </div>
      </div>

      <h3 style="font-size:16.5px;margin-bottom:12px">🎖️ Trofeje a Achievementy (${unlockedCount} / ${
      H.ACHIEVEMENTS.length
    } odomknutých)</h3>
      <div class="ach-grid">
        ${H.ACHIEVEMENTS.map((a) => {
          const ok = Boolean(u.achievements[a.id]);
          return `
            <div class="ach-card ${ok ? "unlocked" : ""}">
              <div class="ach-ico">${a.icon}</div>
              <div>
                <div style="font-weight:800;font-size:14px">${H.escapeHtml(a.title)} ${ok ? "✓" : ""}</div>
                <div class="muted-sm">${H.escapeHtml(a.desc)}</div>
                <div style="font-size:11.5px;font-weight:800;color:var(--primary);margin-top:3px">Odmena: +${a.reward} 💎</div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;

    root.innerHTML = html;

    document.getElementById("buyJokerBtn").onclick = () => {
      if (u.crystals < 15) return;
      u.crystals -= 15;
      u.jokers += 1;
      H.saveStore();
      H.showToast("🃏 Kúpil si +1 Žolík 50:50!");
      render();
    };

    document.getElementById("buyBoostBtn").onclick = () => {
      if (u.crystals < 30 || H.isBoostActive(u)) return;
      u.crystals -= 30;
      u.boostUntil = Date.now() + 15 * 60 * 1000;
      H.saveStore();
      H.playSound("levelup");
      H.showToast("⚡ 2x XP Boost aktivovaný na 15 minút!");
      render();
    };

    root.querySelectorAll("[data-buytheme]").forEach((b) => {
      b.onclick = () => {
        const th = H.SHOP_THEMES.find((x) => x.id === b.dataset.buytheme);
        if (!th || u.crystals < th.cost) return;
        u.crystals -= th.cost;
        u.unlockedThemes.push(th.id);
        u.equippedTheme = th.id;
        H.saveStore();
        H.showToast(`🎨 Téma "${th.name}" odomknutá a aktivovaná!`);
        render();
      };
    });

    root.querySelectorAll("[data-equiptheme]").forEach((b) => {
      b.onclick = () => {
        u.equippedTheme = b.dataset.equiptheme;
        H.saveStore();
        render();
      };
    });
  }

  /* -------------------- 7. CHEATSHEET (VZORCE & KONŠTANTY) -------------------- */
  function renderCheatsheet(root) {
    const cs = DATA.cheatsheet;
    const q = STATE.cheatQuery.trim().toLowerCase();

    const consts = cs.constants.filter(
      (c) => !q || c.name.toLowerCase().includes(q) || c.sym.toLowerCase().includes(q)
    );

    let html = `
      <div class="toolbar-card">
        <input
          type="text"
          id="cheatSearch"
          class="inp-text"
          style="flex:1;min-width:240px;padding:9px 14px"
          placeholder="🔍 Hľadaj vzorec, veličinu alebo konštantu (napr. Fermi, Bohrov, permitivita, supravodič...)"
          value="${H.escapeHtml(STATE.cheatQuery)}"
        />
        <div class="controls-wrap">
          <button class="btn ${STATE.cheatSec === "all" ? "btn-primary" : "btn-secondary"} btn-sm" data-csec="all">Všetko</button>
          ${cs.sections
            .map(
              (s) =>
                `<button class="btn ${STATE.cheatSec === s.id ? "btn-primary" : "btn-secondary"} btn-sm" data-csec="${
                  s.id
                }">${H.escapeHtml(s.title.split(" ")[0])}</button>`
            )
            .join("")}
        </div>
      </div>
    `;

    if ((STATE.cheatSec === "all" || q) && consts.length > 0) {
      html += `
        <div class="q-card" style="padding:18px 20px;margin-bottom:18px">
          <h3 style="font-size:15.5px;margin-bottom:12px">📌 Fyzikálne konštanty (ZIM)</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(255px,1fr));gap:10px">
            ${consts
              .map(
                (c) => `
              <div class="quest-row" style="flex-direction:column;align-items:flex-start;gap:4px">
                <div style="display:flex;justify-content:space-between;width:100%">
                  <strong style="color:var(--primary)">${H.renderTex(c.sym, false)}</strong>
                  <span>${H.renderTex(c.val, false)}</span>
                </div>
                <span class="muted-sm">${H.escapeHtml(c.name)}</span>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      `;
    }

    cs.sections.forEach((sec) => {
      if (STATE.cheatSec !== "all" && STATE.cheatSec !== sec.id) return;
      const fList = sec.formulas.filter(
        (f) => !q || f.label.toLowerCase().includes(q) || f.tex.toLowerCase().includes(q)
      );
      if (!fList.length) return;
      html += `
        <div class="q-card" style="padding:0;overflow:hidden;margin-bottom:18px">
          <div style="background:${sec.color};color:#fff;padding:12px 20px;font-weight:800;font-size:15px">
            ${H.escapeHtml(sec.title)}
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:12px;padding:18px">
            ${fList
              .map(
                (f) => `
              <div style="padding:12px 14px;border-radius:12px;background:var(--bg-surface-2);border:1px solid var(--border);overflow-x:auto">
                <div class="muted-sm" style="font-weight:700;margin-bottom:6px">${H.escapeHtml(f.label)}</div>
                <div>${H.renderTex(f.tex, true)}</div>
              </div>
            `
              )
              .join("")}
          </div>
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
        if (ni) {
          ni.focus();
          ni.setSelectionRange(pos, pos);
        }
      };
    }
    root.querySelectorAll("[data-csec]").forEach((b) => {
      b.onclick = () => {
        STATE.cheatSec = b.dataset.csec;
        renderCheatsheet(root);
      };
    });
  }

  /* -------------------- GLOBAL EVENTS & KEYBOARD -------------------- */
  function initEvents() {
    document.getElementById("brandHome").onclick = () => {
      stopTimer();
      STATE.view = "home";
      render();
    };

    document.querySelectorAll("#mainNav .nav-pill").forEach((btn) => {
      btn.onclick = () => {
        stopTimer();
        const v = btn.dataset.view;
        if (v === "flashcards" && !STATE.fcDeck.length) initFlashcardsDeck();
        STATE.view = v;
        render();
      };
    });

    document.getElementById("userProfileBtn").onclick = () => H.openProfileModal(render);
    document.getElementById("crystalsPill").onclick = () => {
      stopTimer();
      STATE.view = "rewards";
      render();
    };
    document.getElementById("themeToggleBtn").onclick = () => {
      H.toggleColorMode();
      syncTopbar();
    };

    window.addEventListener("keydown", (e) => {
      const tag = (document.activeElement?.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (document.querySelector(".modal-backdrop:not(.hidden)")) return;

      const k = e.key.toLowerCase();

      if (STATE.view === "quiz_run" && STATE.quiz) {
        const item = STATE.quiz.items[STATE.quiz.index];
        if (k === "1" || k === "a") {
          e.preventDefault();
          chooseQuizOption(0);
        } else if (k === "2" || k === "b") {
          e.preventDefault();
          chooseQuizOption(1);
        } else if (k === "3" || k === "c") {
          e.preventDefault();
          chooseQuizOption(2);
        } else if (k === "enter" && item.answered && STATE.quiz.feedbackMode === "instant") {
          e.preventDefault();
          nextQuizQuestion();
        }
      } else if (STATE.view === "infinite" && STATE.infRun && !STATE.infRun.over) {
        const item = STATE.infRun.current;
        if (!item.answered) {
          if (k === "1" || k === "a") {
            e.preventDefault();
            answerInfinite(0);
          } else if (k === "2" || k === "b") {
            e.preventDefault();
            answerInfinite(1);
          } else if (k === "3" || k === "c") {
            e.preventDefault();
            answerInfinite(2);
          }
        } else if (k === "enter") {
          e.preventDefault();
          advanceInfinite();
        }
      } else if (STATE.view === "flashcards" && STATE.fcDeck.length) {
        if (e.code === "Space") {
          e.preventDefault();
          STATE.fcFlipped = !STATE.fcFlipped;
          document.getElementById("fcInner")?.classList.toggle("is-flipped", STATE.fcFlipped);
        } else if (k === "1") {
          e.preventDefault();
          rateFlashcard("bad");
        } else if (k === "2") {
          e.preventDefault();
          rateFlashcard("mid");
        } else if (k === "3") {
          e.preventDefault();
          rateFlashcard("good");
        }
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initEvents();
    render();
  });
})();
