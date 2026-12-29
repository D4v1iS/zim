/* ==========================================================================
   ZIM Minimalist Study App — Clean UI, Quiz (ABC + Timer + 40 Exam),
   Flashcards, Infinite Run, XP/Rewards & Per-User Progress
   ========================================================================== */
(function () {
  "use strict";

  const H = window.StudyHub;
  const DATA = window.ZIM_DATA;

  const STATE = {
    view: "home",
    selectedCats: new Set(),
    quizSource: "all",
    quizCount: "40",
    timerMode: "countdown",
    feedbackMode: "instant",
    quiz: null,
    fcCat: "all",
    fcFilter: "all",
    fcDeck: [],
    fcIndex: 0,
    fcFlipped: false,
    infConfigMode: "survival",
    infCat: "all",
    infRun: null,
    cheatQuery: "",
    cheatSec: "all",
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
    const accuracy = totalAttempts > 0 ? Math.round((totalOk / totalAttempts) * 100) : null;
    let dot = "dot-new", label = "Netrénované";
    if (seen > 0) {
      if (accuracy >= 80 && mastered >= Math.ceil(qs.length * 0.5)) {
        dot = "dot-strong";
        label = `${accuracy} %`;
      } else if (accuracy < 60 || weakCount >= 3) {
        dot = "dot-weak";
        label = `${accuracy} %`;
      } else {
        dot = "dot-mid";
        label = `${accuracy} %`;
      }
    }
    return { total: qs.length, mastered, seen, accuracy, weakCount, dot, label };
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

  /* -------------------- HOME -------------------- */
  function renderHome(root) {
    const u = H.getActiveUser();
    const lv = H.getLevelInfo(u.xp);
    const weakQs = getWeakQuestions(u);
    const totalMastered = DATA.questions.filter((q) => u.zim.items[q.id]?.lastOk && u.zim.items[q.id]?.ok > 0).length;

    root.innerHTML = `
      <section class="status-strip">
        <div class="status-user">
          <div>
            <div style="font-weight:600;font-size:14.5px">
              ${H.escapeHtml(u.name)}
              <span class="muted-sm" style="font-weight:400"> · ${H.escapeHtml(lv.rankTitle)}</span>
            </div>
            <div class="status-xp-wrap">
              <div class="xp-track"><div class="xp-fill" style="width:${lv.pct}%"></div></div>
            </div>
          </div>
        </div>
        <div class="status-metrics">
          <span>Level <span class="metric-val">${lv.level}</span> <span class="muted-sm">(${lv.currentXp}/${lv.neededXp} XP)</span></span>
          <span>Ovládané <span class="metric-val">${totalMastered}/${DATA.questions.length}</span></span>
          <span style="cursor:pointer" id="goRewardsLink">Kryštály <span class="metric-val">${u.crystals} 💎</span></span>
        </div>
      </section>

      <section class="modes-grid">
        <div class="mode-card primary-card" id="quickExam40">
          <div>
            <div class="mode-title">Skúškový test (40 otázok)</div>
            <div class="mode-desc">A/B/C · časový limit 30 min · známka A–FX</div>
          </div>
          <span class="mode-arrow">→</span>
        </div>

        <div class="mode-card" id="quickCustomQuiz">
          <div>
            <div class="mode-title">Vlastný A/B/C kvíz</div>
            <div class="mode-desc">Výber tém, počtu otázok a merania času</div>
          </div>
          <span class="mode-arrow">→</span>
        </div>

        <div class="mode-card" id="quickFlashcards">
          <div>
            <div class="mode-title">Flashcards</div>
            <div class="mode-desc">Otáčacie kartičky na rýchlu teóriu</div>
          </div>
          <span class="mode-arrow">→</span>
        </div>

        <div class="mode-card" id="quickInfinite">
          <div>
            <div class="mode-title">Infinite Run</div>
            <div class="mode-desc">Nekonečné otázky a combo XP · rekord ${u.zim.bestInfinite || 0}</div>
          </div>
          <span class="mode-arrow">→</span>
        </div>
      </section>

      <div class="section-head">
        <span class="section-title">Témy 1 – 12 (${DATA.questions.length} teoretických otázok)</span>
        ${
          weakQs.length > 0
            ? `<button class="btn btn-danger btn-sm" id="quickWeakBtn">Precvičiť slabé otázky (${weakQs.length})</button>`
            : `<span class="muted-sm">Kliknutím na tému spustíš kvíz</span>`
        }
      </div>

      <div class="list-card">
        ${DATA.categories
          .map((cat) => {
            const st = getUserTopicStats(u, cat.id);
            const pct = Math.round((st.mastered / st.total) * 100);
            return `
              <div class="topic-row">
                <div class="topic-left" data-catquiz="${cat.id}">
                  <span class="topic-idx">${H.escapeHtml(cat.num)}</span>
                  <span class="topic-title">${H.escapeHtml(cat.title)}</span>
                </div>
                <div class="topic-right">
                  <button class="btn btn-ghost btn-sm" data-catfc="${cat.id}">Kartičky</button>
                  <span class="dot ${st.dot}" title="${st.label}"></span>
                  <div class="mini-progress"><div class="mini-progress-fill" style="width:${pct}%"></div></div>
                  <span class="topic-count">${st.mastered}/${st.total}</span>
                </div>
              </div>
            `;
          })
          .join("")}
      </div>
    `;

    document.getElementById("goRewardsLink").onclick = () => { STATE.view = "rewards"; render(); };
    document.getElementById("quickExam40").onclick = () => startExam40();
    document.getElementById("quickCustomQuiz").onclick = () => { STATE.view = "quiz_setup"; render(); };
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
        launchQuizWithPool(DATA.questions.filter((q) => q.c === cid), `${cat.num}. ${cat.title}`, "stopwatch", "instant", false);
      };
    });
    root.querySelectorAll("[data-catfc]").forEach((btn) => {
      btn.onclick = () => {
        STATE.fcCat = btn.dataset.catfc; STATE.fcFilter = "all"; initFlashcardsDeck(); STATE.view = "flashcards"; render();
      };
    });
  }

  /* -------------------- QUIZ SETUP & RUN -------------------- */
  function startExam40() {
    launchQuizWithPool(shuffle(DATA.questions).slice(0, 40), "Skúškový test (40 otázok)", "countdown", "end", true, 30 * 60);
  }

  function renderQuizSetup(root) {
    const u = H.getActiveUser();
    const weakQs = getWeakQuestions(u);

    root.innerHTML = `
      <div class="study-wrap">
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:20px">
            <div>
              <h2 style="font-size:17px;font-weight:600">Nastavenie A/B/C kvízu</h2>
              <p class="muted-sm">Zvoľ počet otázok, spôsob merania času a okruhy.</p>
            </div>
            <button class="btn btn-secondary btn-sm" id="btnQuick40">Test 40 otázok / 30 min →</button>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin-bottom:20px">
            <div>
              <label class="muted-sm" style="display:block;margin-bottom:5px">Počet otázok</label>
              <select class="inp-select" style="width:100%" id="cfgCount">
                <option value="10" ${STATE.quizCount === "10" ? "selected" : ""}>10 otázok</option>
                <option value="20" ${STATE.quizCount === "20" ? "selected" : ""}>20 otázok</option>
                <option value="40" ${STATE.quizCount === "40" ? "selected" : ""}>40 otázok (Skúška)</option>
                <option value="all" ${STATE.quizCount === "all" ? "selected" : ""}>Všetky</option>
              </select>
            </div>
            <div>
              <label class="muted-sm" style="display:block;margin-bottom:5px">Časovač</label>
              <select class="inp-select" style="width:100%" id="cfgTimer">
                <option value="countdown" ${STATE.timerMode === "countdown" ? "selected" : ""}>Odpočet (30 min / 45s na ot.)</option>
                <option value="stopwatch" ${STATE.timerMode === "stopwatch" ? "selected" : ""}>Stopky (meranie času)</option>
                <option value="none" ${STATE.timerMode === "none" ? "selected" : ""}>Bez časovača</option>
              </select>
            </div>
            <div>
              <label class="muted-sm" style="display:block;margin-bottom:5px">Vyhodnotenie</label>
              <select class="inp-select" style="width:100%" id="cfgFb">
                <option value="instant" ${STATE.feedbackMode === "instant" ? "selected" : ""}>Hneď po odpovedi</option>
                <option value="end" ${STATE.feedbackMode === "end" ? "selected" : ""}>Až na konci testu</option>
              </select>
            </div>
            <div>
              <label class="muted-sm" style="display:block;margin-bottom:5px">Okruh</label>
              <select class="inp-select" style="width:100%" id="cfgSrc">
                <option value="all" ${STATE.quizSource === "all" ? "selected" : ""}>Všetky témy (${DATA.questions.length})</option>
                <option value="selected" ${STATE.quizSource === "selected" ? "selected" : ""}>Vybrané témy (${STATE.selectedCats.size})</option>
                <option value="weak" ${STATE.quizSource === "weak" ? "selected" : ""}>Moje slabé otázky (${weakQs.length})</option>
              </select>
            </div>
          </div>

          <div style="margin-bottom:20px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
              <span class="muted-sm">Témy (klikni pre výber konkrétnych):</span>
              ${STATE.selectedCats.size > 0 ? `<button class="btn btn-ghost btn-sm" id="btnClrSel">Zrušiť výber</button>` : ""}
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px">
              ${DATA.categories
                .map(
                  (c) =>
                    `<button class="chip-toggle ${STATE.selectedCats.has(c.id) ? "on" : ""}" data-pick="${c.id}">${H.escapeHtml(
                      c.num
                    )}. ${H.escapeHtml(c.title)}</button>`
                )
                .join("")}
            </div>
          </div>

          <button class="btn btn-primary" style="width:100%;padding:10px" id="btnGoQuiz">Spustiť kvíz</button>
        </div>
      </div>
    `;

    document.getElementById("btnQuick40").onclick = () => startExam40();
    document.getElementById("cfgCount").onchange = (e) => (STATE.quizCount = e.target.value);
    document.getElementById("cfgTimer").onchange = (e) => (STATE.timerMode = e.target.value);
    document.getElementById("cfgFb").onchange = (e) => (STATE.feedbackMode = e.target.value);
    document.getElementById("cfgSrc").onchange = (e) => (STATE.quizSource = e.target.value);
    document.getElementById("btnClrSel")?.addEventListener("click", () => {
      STATE.selectedCats.clear();
      STATE.quizSource = "all";
      render();
    });
    root.querySelectorAll("[data-pick]").forEach((b) => {
      b.onclick = () => {
        const cid = b.dataset.pick;
        if (STATE.selectedCats.has(cid)) STATE.selectedCats.delete(cid);
        else STATE.selectedCats.add(cid);
        STATE.quizSource = STATE.selectedCats.size > 0 ? "selected" : "all";
        render();
      };
    });

    document.getElementById("btnGoQuiz").onclick = () => {
      let pool = DATA.questions;
      let title = "Mix tém 1–12";
      if (STATE.quizSource === "weak") {
        pool = weakQs;
        title = "Slabé otázky";
      } else if (STATE.quizSource === "selected" && STATE.selectedCats.size > 0) {
        pool = DATA.questions.filter((q) => STATE.selectedCats.has(q.c));
        title = `Vybrané témy (${STATE.selectedCats.size})`;
      }
      if (!pool.length) {
        H.showToast("V tomto výbere nie sú žiadne otázky.");
        return;
      }
      pool = shuffle(pool);
      const is40 = STATE.quizCount === "40" && pool.length >= 40;
      if (STATE.quizCount !== "all") pool = pool.slice(0, Number(STATE.quizCount) || 20);
      const lim = STATE.timerMode === "countdown" ? (pool.length === 40 ? 30 * 60 : Math.max(60, pool.length * 45)) : 0;
      launchQuizWithPool(pool, title, STATE.timerMode, STATE.feedbackMode, is40, lim);
    };
  }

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
          <button class="btn btn-ghost btn-sm" id="btnAbortQuiz">← Ukončiť</button>
          <div class="study-meta">
            ${
              qz.feedbackMode === "instant" && !item.answered && item.eliminated.length === 0 && u.jokers > 0
                ? `<button class="btn btn-ghost btn-sm" id="btnJoker">50:50 (${u.jokers})</button>`
                : ""
            }
            ${qz.feedbackMode === "instant" && qz.combo >= 2 ? `<span style="color:var(--warning)">${qz.combo}× combo</span>` : ""}
            <span>${qz.feedbackMode === "instant" ? `${correctCount}/${answeredCount}` : `${answeredCount}/${total}`}</span>
            ${
              qz.timerMode !== "none"
                ? `<span id="liveTimer" style="${
                    qz.timerMode === "countdown" && qz.remainingSec <= 120 ? "color:var(--danger);font-weight:600" : ""
                  }">${qz.timerMode === "countdown" ? fmtTime(qz.remainingSec) : fmtTime(qz.elapsedSec)}</span>`
                : ""
            }
          </div>
        </div>

        <div class="thin-bar"><div class="thin-bar-fill" style="width:${pct}%"></div></div>

        <div class="card">
          <div class="q-meta">
            <span>Téma ${H.escapeHtml(cat.num)} · ${H.escapeHtml(cat.title)}</span>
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

          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:18px">
            <span class="muted-sm"><kbd>A</kbd> <kbd>B</kbd> <kbd>C</kbd> · <kbd>Enter</kbd></span>
            <div style="display:flex;gap:8px">
              ${qz.feedbackMode === "end" && qz.index > 0 ? `<button class="btn btn-secondary btn-sm" id="btnPrevQ">Späť</button>` : ""}
              ${
                qz.feedbackMode === "end"
                  ? qz.index < total - 1
                    ? `<button class="btn btn-secondary btn-sm" id="btnNextQ">Ďalej →</button>`
                    : `<button class="btn btn-primary btn-sm" id="btnFinQ">Vyhodnotiť</button>`
                  : item.answered
                  ? `<button class="btn btn-primary btn-sm" id="btnNextQ">${qz.index === total - 1 ? "Výsledok →" : "Ďalej →"}</button>`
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
        <div class="card" style="margin-bottom:20px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:16px">
          <div>
            <div class="muted-sm">${H.escapeHtml(qz.title)} ${qz.timedOut ? "· Čas vypršal" : ""}</div>
            <div style="font-size:24px;font-weight:700;margin:4px 0">
              <span style="color:${gradeInfo.color}">${pct} % · ${gradeInfo.grade}</span>
            </div>
            <div class="muted-sm">
              Správne ${correct} z ${total}
              ${total === 40 ? ` · ${correct * 2}/80 b` : ""}
              ${qz.elapsedSec > 0 ? ` · Čas ${fmtTime(qz.elapsedSec)}` : ""}
              · +${qz.xpEarned} XP
            </div>
          </div>
          <div style="display:flex;gap:8px">
            ${missed.length > 0 ? `<button class="btn btn-primary" id="btnRetryMissed">Opakovať chyby (${missed.length})</button>` : ""}
            <button class="btn btn-secondary" id="btnBackHome">Prehľad</button>
          </div>
        </div>

        <div class="list-card">
          ${[...missed, ...qz.items.filter((x) => x.answered && x.isCorrect)]
            .map((it) => {
              const ok = it.answered && it.isCorrect;
              return `
                <div style="padding:15px 18px;border-bottom:1px solid var(--border)">
                  <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px">
                    <span class="muted-sm">Téma ${H.escapeHtml(getCat(it.c).num)}</span>
                    <span style="color:${ok ? "var(--success)" : "var(--danger)"};font-weight:600">${ok ? "Správne" : "Chyba"}</span>
                  </div>
                  <div style="font-weight:600;margin-bottom:6px">${H.renderRichText(it.q)}</div>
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

  /* -------------------- FLASHCARDS -------------------- */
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

    let html = `
      <div class="study-wrap">
        <div class="toolbar">
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <select class="inp-select" id="fcCatSel">
              <option value="all" ${STATE.fcCat === "all" ? "selected" : ""}>Všetky témy</option>
              ${DATA.categories.map((c) => `<option value="${c.id}" ${STATE.fcCat === c.id ? "selected" : ""}>${c.num}. ${H.escapeHtml(c.title)}</option>`).join("")}
            </select>
            <select class="inp-select" id="fcFilterSel">
              <option value="all" ${STATE.fcFilter === "all" ? "selected" : ""}>Všetky</option>
              <option value="unmastered" ${STATE.fcFilter === "unmastered" ? "selected" : ""}>Neovládané</option>
              <option value="weak" ${STATE.fcFilter === "weak" ? "selected" : ""}>Problémové</option>
            </select>
          </div>
          <span class="muted-sm">${card ? `${STATE.fcIndex + 1} / ${deck.length}` : "0"}</span>
        </div>
    `;

    if (!card) {
      html += `
        <div class="card" style="text-align:center;padding:40px">
          <p style="margin-bottom:14px">V tomto filtri nie sú žiadne kartičky.</p>
          <button class="btn btn-secondary btn-sm" id="fcResetBtn">Zobraziť všetky</button>
        </div></div>`;
      root.innerHTML = html;
      bindFcSelects();
      document.getElementById("fcResetBtn").onclick = () => { STATE.fcFilter = "all"; initFlashcardsDeck(); render(); };
      return;
    }

    const cat = getCat(card.c);
    html += `
        <div class="flashcard-scene" id="fcScene">
          <div class="flashcard-inner ${STATE.fcFlipped ? "is-flipped" : ""}" id="fcInner">
            <div class="flashcard-face">
              <div class="q-meta"><span>Téma ${H.escapeHtml(cat.num)} · ${H.escapeHtml(cat.title)}</span><span>Otočiť <kbd>Space</kbd></span></div>
              <div class="fc-question">${H.renderRichText(card.q)}</div>
              <div class="muted-sm" style="text-align:center">Klikni pre odpoveď</div>
            </div>
            <div class="flashcard-face flashcard-back">
              <div class="q-meta"><span>Odpoveď</span><span>Otočiť späť</span></div>
              <div style="margin:auto 0">
                <div class="fc-answer">${H.renderRichText(card.o[card.a])}</div>
                <div class="muted-sm" style="font-size:13.8px;line-height:1.6">${H.renderRichText(card.e)}</div>
              </div>
              <div class="muted-sm" style="text-align:center">Ohodnoť nižšie (<kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd>)</div>
            </div>
          </div>
        </div>

        <div class="fc-actions">
          <button class="btn btn-danger" id="fcBad">Nevedel som (1)</button>
          <button class="btn btn-secondary" id="fcMid">Váhal som (2)</button>
          <button class="btn btn-success" id="fcGood">Vedel som (3)</button>
        </div>
      </div>
    `;

    root.innerHTML = html;
    bindFcSelects();
    document.getElementById("fcScene").onclick = () => {
      STATE.fcFlipped = !STATE.fcFlipped;
      document.getElementById("fcInner")?.classList.toggle("is-flipped", STATE.fcFlipped);
    };
    document.getElementById("fcBad").onclick = () => rateFlashcard("bad");
    document.getElementById("fcMid").onclick = () => rateFlashcard("mid");
    document.getElementById("fcGood").onclick = () => rateFlashcard("good");
  }

  function bindFcSelects() {
    document.getElementById("fcCatSel")?.addEventListener("change", (e) => { STATE.fcCat = e.target.value; initFlashcardsDeck(); render(); });
    document.getElementById("fcFilterSel")?.addEventListener("change", (e) => { STATE.fcFilter = e.target.value; initFlashcardsDeck(); render(); });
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

  /* -------------------- INFINITE RUN -------------------- */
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
        <div class="study-wrap">
          <div class="card">
            <h2 style="font-size:18px;font-weight:600;margin-bottom:6px">Infinite Run</h2>
            <p class="muted-sm" style="margin-bottom:18px">Nekonečný sled A/B/C otázok. Séria správnych odpovedí násobí získané XP až 4×. Osobný rekord: <strong>${u.zim.bestInfinite || 0}</strong>.</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:18px">
              <select class="inp-select" id="infMode">
                <option value="survival" ${STATE.infConfigMode === "survival" ? "selected" : ""}>Survival (3 životy)</option>
                <option value="zen" ${STATE.infConfigMode === "zen" ? "selected" : ""}>Zen (bez konca)</option>
              </select>
              <select class="inp-select" id="infCat">
                <option value="all" ${STATE.infCat === "all" ? "selected" : ""}>Všetky témy 1–12</option>
                ${DATA.categories.map((c) => `<option value="${c.id}" ${STATE.infCat === c.id ? "selected" : ""}>${c.num}. ${H.escapeHtml(c.title)}</option>`).join("")}
              </select>
            </div>
            <button class="btn btn-primary" id="btnStartInf">Začať beh</button>
          </div>
        </div>
      `;
      document.getElementById("infMode").onchange = (e) => (STATE.infConfigMode = e.target.value);
      document.getElementById("infCat").onchange = (e) => (STATE.infCat = e.target.value);
      document.getElementById("btnStartInf").onclick = () => {
        STATE.infRun = {
          mode: STATE.infConfigMode,
          cat: STATE.infCat,
          lives: STATE.infConfigMode === "survival" ? 3 : 999,
          score: 0,
          combo: 0,
          maxCombo: 0,
          xpEarned: 0,
          over: false,
          current: pickNextInf(STATE.infCat, null),
        };
        render();
      };
      return;
    }

    if (run.over) {
      root.innerHTML = `
        <div class="study-wrap">
          <div class="card" style="text-align:center;padding:34px">
            <div class="muted-sm">Koniec behu</div>
            <div style="font-size:28px;font-weight:700;margin:6px 0">${run.score} správnych</div>
            <p class="muted-sm" style="margin-bottom:20px">Max combo ${run.maxCombo}× · +${run.xpEarned} XP · Rekord ${u.zim.bestInfinite || 0}</p>
            <div style="display:flex;justify-content:center;gap:10px">
              <button class="btn btn-primary" id="btnInfAgain">Znova</button>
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
          <button class="btn btn-ghost btn-sm" id="btnStopInf">Ukončiť beh</button>
          <div class="study-meta">
            ${!item.answered && item.eliminated.length === 0 && u.jokers > 0 ? `<button class="btn btn-ghost btn-sm" id="btnInfJoker">50:50 (${u.jokers})</button>` : ""}
            ${run.mode === "survival" ? `<span>Životy: ${run.lives}/3</span>` : ""}
            <span>Combo ${run.combo} (${mult}×)</span>
            <span style="color:var(--text-main);font-weight:600">Skóre ${run.score}</span>
          </div>
        </div>

        <div class="card">
          <div class="q-meta"><span>Téma ${H.escapeHtml(cat.num)} · ${H.escapeHtml(cat.title)}</span><span>+${run.xpEarned} XP</span></div>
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
                  <button class="btn btn-primary btn-sm" id="btnInfNext">${run.mode === "survival" && run.lives <= 0 ? "Zhrnutie →" : "Ďalej →"}</button>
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

  /* -------------------- PROGRESS ("ČO MI IDE A ČO NIE") -------------------- */
  function renderProgress(root) {
    const u = H.getActiveUser();
    const rows = DATA.categories.map((cat) => ({ cat, st: getUserTopicStats(u, cat.id) }));
    const weakQs = getWeakQuestions(u);
    const mastered = DATA.questions.filter((q) => u.zim.items[q.id]?.lastOk && u.zim.items[q.id]?.ok > 0).length;
    const usersSorted = H.STORE.users.slice().sort((a, b) => b.xp - a.xp);

    root.innerHTML = `
      <div class="section-head" style="margin-bottom:14px">
        <span style="font-size:17px;font-weight:600">Progress používateľa · ${H.escapeHtml(u.name)}</span>
        <button class="btn btn-secondary btn-sm" id="btnSwitchUser">Prepnúť / pridať používateľa</button>
      </div>

      <div class="kpi-row">
        <div class="kpi-cell"><div class="muted-sm">Ovládané</div><div class="kpi-num">${mastered}/${DATA.questions.length}</div></div>
        <div class="kpi-cell"><div class="muted-sm">Celkové XP</div><div class="kpi-num">${u.xp}</div></div>
        <div class="kpi-cell"><div class="muted-sm">Slabé otázky</div><div class="kpi-num" style="color:${weakQs.length ? "var(--danger)" : "var(--text-main)"}">${weakQs.length}</div></div>
        <div class="kpi-cell"><div class="muted-sm">Infinite rekord</div><div class="kpi-num">${u.zim.bestInfinite || 0}</div></div>
      </div>

      <div class="section-head"><span class="section-title">Úspešnosť podľa tém (zelená = ide ti to, červená = slabé miesto)</span></div>
      <div class="list-card" style="margin-bottom:24px">
        ${rows
          .map(
            ({ cat, st }) => `
            <div class="topic-row">
              <div class="topic-left" data-trcat="${cat.id}">
                <span class="topic-idx">${H.escapeHtml(cat.num)}</span>
                <span class="topic-title">${H.escapeHtml(cat.title)}</span>
              </div>
              <div class="topic-right">
                <span class="muted-sm">${st.label}</span>
                <span class="dot ${st.dot}"></span>
                <span class="topic-count">${st.mastered}/${st.total}</span>
              </div>
            </div>
          `
          )
          .join("")}
      </div>

      ${
        weakQs.length > 0
          ? `
        <div class="section-head">
          <span class="section-title">Otázky, ktoré ti nejdú (${weakQs.length})</span>
          <button class="btn btn-primary btn-sm" id="btnPracticeWeak">Precvičiť v kvíze →</button>
        </div>
        <div class="list-card" style="margin-bottom:24px">
          ${weakQs
            .slice(0, 12)
            .map((q) => {
              const r = u.zim.items[q.id];
              return `
                <div style="padding:12px 16px;border-bottom:1px solid var(--border)">
                  <div style="display:flex;justify-content:space-between;font-size:12px" class="muted-sm">
                    <span>Téma ${getCat(q.c).num}</span>
                    <span style="color:var(--danger)">Chyby: ${r.fail}×</span>
                  </div>
                  <div style="font-weight:500;margin:3px 0">${H.renderRichText(q.q)}</div>
                  <div style="font-size:13px;color:var(--success)">${H.renderRichText(q.o[q.a])}</div>
                </div>
              `;
            })
            .join("")}
        </div>
      `
          : ""
      }

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px">
        <div>
          <div class="section-head"><span class="section-title">Používatelia na tomto zariadení</span></div>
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
          <div class="section-head"><span class="section-title">Posledné testy</span></div>
          <div class="list-card">
            ${
              !u.zim.history.length
                ? `<div class="row-item"><span class="muted-sm">Zatiaľ žiadne dokončené testy.</span></div>`
                : u.zim.history
                    .slice(0, 8)
                    .map(
                      (h) => `
                  <div class="row-item">
                    <div>
                      <div style="font-weight:500">${H.escapeHtml(h.title)}</div>
                      <div class="muted-sm">${H.escapeHtml(h.date)}</div>
                    </div>
                    <span style="font-weight:600">${h.pct} % (${h.grade})</span>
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
        launchQuizWithPool(DATA.questions.filter((q) => q.c === cat.id), `${cat.num}. ${cat.title}`, "stopwatch", "instant", false);
      };
    });
  }

  /* -------------------- REWARDS & QUESTS -------------------- */
  function renderRewards(root) {
    const u = H.getActiveUser();
    const unlockedCount = Object.keys(u.achievements).length;

    root.innerHTML = `
      <div class="section-head" style="margin-bottom:14px">
        <span style="font-size:17px;font-weight:600">Odmeny &amp; Levelovanie</span>
        <span class="muted-sm">Zostatok: <strong style="color:var(--text-main)">${u.crystals} 💎</strong> · Žolíky 50:50: <strong style="color:var(--text-main)">${u.jokers}</strong></span>
      </div>

      <div class="section-head"><span class="section-title">Denné výzvy</span></div>
      <div class="list-card" style="margin-bottom:22px">
        ${u.daily.quests
          .map(
            (q) => `
          <div class="row-item">
            <span style="${q.done ? "text-decoration:line-through;color:var(--text-muted)" : ""}">${H.escapeHtml(q.label)}</span>
            <span class="muted-sm" style="font-weight:600;color:${q.done ? "var(--success)" : "var(--primary)"}">${q.progress}/${q.goal} (+${q.crystals} 💎)</span>
          </div>
        `
          )
          .join("")}
      </div>

      <div class="section-head"><span class="section-title">Obchod odmien</span></div>
      <div class="list-card" style="margin-bottom:22px">
        <div class="row-item">
          <div><div style="font-weight:500">Žolík 50:50 (+1 ks)</div><div class="muted-sm">Škrtne nesprávnu možnosť v kvíze alebo Infinite Rune</div></div>
          <button class="btn btn-secondary btn-sm" id="buyJoker" ${u.crystals < 15 ? "disabled" : ""}>15 💎</button>
        </div>
        <div class="row-item">
          <div><div style="font-weight:500">2× XP Boost (15 minút)</div><div class="muted-sm">${H.isBoostActive(u) ? "Aktívny" : "Zdvojnásobí získané XP"}</div></div>
          <button class="btn btn-secondary btn-sm" id="buyBoost" ${u.crystals < 30 || H.isBoostActive(u) ? "disabled" : ""}>30 💎</button>
        </div>
        ${H.SHOP_THEMES.map((th) => {
          const owned = u.unlockedThemes.includes(th.id);
          const eq = u.equippedTheme === th.id;
          return `
            <div class="row-item">
              <div style="display:flex;align-items:center;gap:10px">
                <span style="width:12px;height:12px;border-radius:50%;background:${th.color};display:inline-block"></span>
                <span>${H.escapeHtml(th.name)}</span>
              </div>
              ${
                eq
                  ? `<span class="muted-sm">Aktívna</span>`
                  : owned
                  ? `<button class="btn btn-ghost btn-sm" data-eqth="${th.id}">Použiť</button>`
                  : `<button class="btn btn-secondary btn-sm" data-buyth="${th.id}" ${u.crystals < th.cost ? "disabled" : ""}>${th.cost} 💎</button>`
              }
            </div>
          `;
        }).join("")}
      </div>

      <div class="section-head"><span class="section-title">Achievementy (${unlockedCount}/${H.ACHIEVEMENTS.length})</span></div>
      <div class="ach-grid">
        ${H.ACHIEVEMENTS.map((a) => {
          const ok = Boolean(u.achievements[a.id]);
          return `
            <div class="ach-item ${ok ? "unlocked" : ""}">
              <div style="display:flex;justify-content:space-between;font-weight:600;margin-bottom:2px">
                <span>${H.escapeHtml(a.title)}</span>
                <span class="muted-sm">+${a.reward} 💎</span>
              </div>
              <div class="muted-sm">${H.escapeHtml(a.desc)}</div>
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

  /* -------------------- CHEATSHEET -------------------- */
  function renderCheatsheet(root) {
    const cs = DATA.cheatsheet;
    const q = STATE.cheatQuery.trim().toLowerCase();
    const consts = cs.constants.filter((c) => !q || c.name.toLowerCase().includes(q) || c.sym.toLowerCase().includes(q));

    let html = `
      <div class="toolbar">
        <input type="text" id="cheatSearch" class="inp-text" style="flex:1;min-width:220px" placeholder="Hľadať vzorec alebo konštantu..." value="${H.escapeHtml(STATE.cheatQuery)}" />
        <select class="inp-select" id="cheatSecSel">
          <option value="all" ${STATE.cheatSec === "all" ? "selected" : ""}>Všetky okruhy</option>
          ${cs.sections.map((s) => `<option value="${s.id}" ${STATE.cheatSec === s.id ? "selected" : ""}>${H.escapeHtml(s.title)}</option>`).join("")}
        </select>
      </div>
    `;

    if ((STATE.cheatSec === "all" || q) && consts.length) {
      html += `
        <div class="section-head"><span class="section-title">Fyzikálne konštanty</span></div>
        <div class="list-card" style="margin-bottom:20px">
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
        <div class="section-head"><span class="section-title">${H.escapeHtml(sec.title)}</span></div>
        <div class="list-card" style="margin-bottom:20px">
          ${fList
            .map(
              (f) => `
            <div style="padding:14px 18px;border-bottom:1px solid var(--border);overflow-x:auto">
              <div class="muted-sm" style="margin-bottom:6px">${H.escapeHtml(f.label)}</div>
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
    document.getElementById("cheatSecSel").onchange = (e) => { STATE.cheatSec = e.target.value; renderCheatsheet(root); };
  }

  /* -------------------- EVENTS & KEYBOARD -------------------- */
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

  document.addEventListener("DOMContentLoaded", () => { initEvents(); render(); });
})();
