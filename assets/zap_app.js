/* ==========================================================================
   ZAP — Modern Graphical Separate Subpage (Karel & C Programming)
   ========================================================================== */
(function () {
  "use strict";

  const H = window.StudyHub;
  const DATA = window.ZAP_DATA;
  const I = window.Icon;
  const Ring = window.ProgressRing;

  const SHORT_ZAP = {
    "ZAP – Karel": "Karel the Robot",
    "ZAP – Round 2": "1D polia & reťazce",
    "ZAP – Round 3": "2D polia & matice",
    "ZAP – zápočtový test": "Zápočtový test",
    "ZAP – C teória": "Jazyk C · teória",
    "ZAP – celý kód": "Celý kód v C",
  };

  const STATE = {
    view: "home",
    zapStyle: "open", // 'open' | 'mcq'
    zapScope: "all",  // 'all' | 'pick'
    zapCat: "ZAP – Karel",
    zapCount: "15",
    timerMode: "stopwatch",
    quiz: null,
    fcCat: "all",
    fcDeck: [],
    fcIndex: 0,
    fcFlipped: false,
    infRun: null,
    timerId: null,
  };

  function shortTitle(cat) {
    return SHORT_ZAP[cat.id] || cat.title;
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
    if (STATE.timerId) { clearInterval(STATE.timerId); STATE.timerId = null; }
  }

  function getZapCatStats(u, catId) {
    const qs = DATA.questions.filter((q) => q.c === catId);
    let mastered = 0, seen = 0, okSum = 0, attSum = 0;
    for (const q of qs) {
      const r = u.zap.items[q.id];
      if (r && (r.ok > 0 || r.fail > 0)) {
        seen++; okSum += r.ok; attSum += r.ok + r.fail;
        if (r.lastOk && r.ok > 0) mastered++;
      }
    }
    const pct = qs.length ? Math.round((mastered / qs.length) * 100) : 0;
    const acc = attSum > 0 ? Math.round((okSum / attSum) * 100) : null;
    const color = !seen ? "var(--border-strong)" : acc >= 80 ? "var(--success)" : acc < 60 ? "var(--danger)" : "var(--primary)";
    return { total: qs.length, mastered, seen, pct, acc, color };
  }

  function prepareItem(q, style) {
    if (style === "mcq") {
      const perm = shuffle([0, 1, 2]);
      return { ...q, modeStyle: "mcq", options: perm.map((i) => q.o[i]), correctIdx: perm.indexOf(0), answered: false, choice: null, isCorrect: false };
    }
    return { ...q, modeStyle: "open", answered: false, userText: "", evalRes: null, isCorrect: false };
  }

  function syncTopbar() {
    const u = H.getActiveUser();
    const lv = H.getLevelInfo(u.xp);
    document.getElementById("topUserName").textContent = u.name;
    document.getElementById("topUserLvl").textContent = `Lv. ${lv.level}`;

    const brandIcon = document.getElementById("zapBrandIcon");
    if (brandIcon && !brandIcon.innerHTML) brandIcon.innerHTML = I("code", 16);

    const themeBtn = document.getElementById("themeToggleBtn");
    if (themeBtn) themeBtn.innerHTML = H.STORE.colorMode === "dark" ? I("sun", 16) : I("moon", 16);

    document.querySelectorAll("#zapNav .nav-link").forEach((btn) => {
      const v = btn.dataset.view;
      const isTr = ["trainer", "quiz_run", "quiz_result"].includes(STATE.view) && v === "trainer";
      btn.classList.toggle("active", STATE.view === v || isTr);
    });
  }

  function render() {
    H.applyAppearance();
    syncTopbar();
    const root = document.getElementById("zapRoot");
    switch (STATE.view) {
      case "home": renderHome(root); break;
      case "trainer": renderTrainerSetup(root); break;
      case "quiz_run": renderQuizRun(root); break;
      case "quiz_result": renderQuizResult(root); break;
      case "flashcards": renderFlashcards(root); break;
      case "infinite": renderInfinite(root); break;
      case "progress": renderProgress(root); break;
      default: renderHome(root);
    }
  }

  /* -------------------- HOME -------------------- */
  function renderHome(root) {
    const u = H.getActiveUser();
    const lv = H.getLevelInfo(u.xp);
    const masteredAll = DATA.questions.filter((q) => u.zap.items[q.id]?.lastOk && u.zap.items[q.id]?.ok > 0).length;

    root.innerHTML = `
      <section class="hero-profile">
        <div class="hp-left">
          ${Ring(lv.pct, 54, 5, "var(--primary)", `Lv.${lv.level}`)}
          <div>
            <div style="font-size:16px;font-weight:800">${H.escapeHtml(u.name)}</div>
            <div class="muted-sm">ZAP · Karel &amp; Jazyk C</div>
          </div>
        </div>
        <div class="hp-stats">
          <div class="stat-pill"><span style="color:var(--primary);display:inline-flex">${I("zap", 15)}</span> ${u.xp} XP</div>
          <div class="stat-pill"><span style="color:var(--success);display:inline-flex">${I("target", 15)}</span> ${masteredAll}/${DATA.questions.length}</div>
        </div>
      </section>

      <section class="bento-modes">
        <div class="bento-card featured" id="zapQuickCode">
          <div class="bento-icon ico-blue">${I("code", 22)}</div>
          <div class="bento-body">
            <div class="bento-title">Písanie kódu</div>
            <div class="bento-sub">Dopisovanie výrazov a funkcií v C</div>
          </div>
          <span class="bento-arrow">${I("arrowRight", 18)}</span>
        </div>

        <div class="bento-card" id="zapQuickAbc">
          <div class="bento-icon ico-violet">${I("exam", 22)}</div>
          <div class="bento-body">
            <div class="bento-title">Kvíz A/B/C</div>
            <div class="bento-sub">Rýchly výber možností s časovačom</div>
          </div>
          <span class="bento-arrow">${I("arrowRight", 18)}</span>
        </div>

        <div class="bento-card" id="zapQuickFc">
          <div class="bento-icon ico-emerald">${I("layers", 22)}</div>
          <div class="bento-body">
            <div class="bento-title">Kartičky</div>
            <div class="bento-sub">3D flashcards so vzorovým kódom</div>
          </div>
          <span class="bento-arrow">${I("arrowRight", 18)}</span>
        </div>

        <div class="bento-card" id="zapQuickInf">
          <div class="bento-icon ico-amber">${I("infinity", 22)}</div>
          <div class="bento-body">
            <div class="bento-title">Infinite Run</div>
            <div class="bento-sub">Survival beh · rekord ${u.zap.bestInfinite || 0}</div>
          </div>
          <span class="bento-arrow">${I("arrowRight", 18)}</span>
        </div>
      </section>

      <div class="sec-header"><span class="sec-label">Okruhy ZAP (${DATA.questions.length} úloh)</span></div>
      <div class="chapter-tiles">
        ${DATA.categories
          .map((cat, i) => {
            const st = getZapCatStats(u, cat.id);
            return `
              <div class="ch-tile" data-zopen="${H.escapeHtml(cat.id)}">
                <div class="ch-tile-top">
                  <span class="ch-num">0${i + 1}</span>
                  ${Ring(st.pct, 36, 3.5, st.color, st.seen ? `${st.pct}%` : "—")}
                </div>
                <div style="padding-right:26px">
                  <div class="ch-name">${H.escapeHtml(shortTitle(cat))}</div>
                  <div class="muted-sm" style="font-size:11.8px;margin-top:2px">${st.mastered}/${st.total} úloh</div>
                </div>
                <button class="ch-fc-mini" data-zabc="${H.escapeHtml(cat.id)}" title="Spustiť ako A/B/C">
                  ${I("exam", 15)}
                </button>
              </div>
            `;
          })
          .join("")}
      </div>
    `;

    document.getElementById("zapQuickCode").onclick = () => startZapQuiz(shuffle(DATA.questions).slice(0, 15), "ZAP Dopisovanie", "open", "stopwatch");
    document.getElementById("zapQuickAbc").onclick = () => startZapQuiz(shuffle(DATA.questions).slice(0, 20), "ZAP Kvíz A/B/C", "mcq", "stopwatch");
    document.getElementById("zapQuickFc").onclick = () => { initFc(); STATE.view = "flashcards"; render(); };
    document.getElementById("zapQuickInf").onclick = () => { STATE.view = "infinite"; render(); };
    root.querySelectorAll("[data-zopen]").forEach((el) => (el.onclick = () => startZapQuiz(DATA.questions.filter((q) => q.c === el.dataset.zopen), el.dataset.zopen, "open", "stopwatch")));
    root.querySelectorAll("[data-zabc]").forEach((b) => {
      b.onclick = (e) => {
        e.stopPropagation();
        startZapQuiz(DATA.questions.filter((q) => q.c === b.dataset.zabc), `${b.dataset.zabc} (A/B/C)`, "mcq", "stopwatch");
      };
    });
  }

  /* -------------------- GRAPHICAL TRAINER LAUNCHER -------------------- */
  function renderTrainerSetup(root) {
    root.innerHTML = `
      <div class="launcher-wrap">
        <div class="glass-card">
          <h2 style="font-size:19px;font-weight:800;letter-spacing:-0.02em;margin-bottom:18px">ZAP Tréning</h2>

          <div class="preset-duo">
            <button class="preset-tile ${STATE.zapStyle === "open" ? "active" : ""}" data-zst="open">
              <span class="bento-icon ico-blue" style="width:40px;height:40px;border-radius:12px">${I("code", 19)}</span>
              <div>
                <div style="font-weight:700;font-size:14px">Písanie kódu</div>
                <div class="muted-sm" style="font-size:12px">Dopisovanie výrazov a C</div>
              </div>
            </button>
            <button class="preset-tile ${STATE.zapStyle === "mcq" ? "active" : ""}" data-zst="mcq">
              <span class="bento-icon ico-violet" style="width:40px;height:40px;border-radius:12px">${I("exam", 19)}</span>
              <div>
                <div style="font-weight:700;font-size:14px">Výber A/B/C</div>
                <div class="muted-sm" style="font-size:12px">Rýchly kvíz z 3 možností</div>
              </div>
            </button>
          </div>

          <div class="cfg-block">
            <div class="cfg-title">Počet úloh</div>
            <div class="seg-group">
              ${["10", "15", "20", "all"]
                .map((v) => `<button class="seg-btn ${STATE.zapCount === v ? "active" : ""}" data-zcnt="${v}">${v === "all" ? "Všetky" : v}</button>`)
                .join("")}
            </div>
          </div>

          <div class="cfg-block">
            <div class="cfg-title">Časovač</div>
            <div class="seg-group">
              <button class="seg-btn ${STATE.timerMode === "stopwatch" ? "active" : ""}" data-ztmr="stopwatch">${I("clock", 15)} Stopky</button>
              <button class="seg-btn ${STATE.timerMode === "countdown" ? "active" : ""}" data-ztmr="countdown">${I("hourglass", 15)} Odpočet</button>
              <button class="seg-btn ${STATE.timerMode === "none" ? "active" : ""}" data-ztmr="none">${I("infinity", 15)} Bez času</button>
            </div>
          </div>

          <div class="cfg-block">
            <div class="cfg-title">Okruh</div>
            <div class="seg-group">
              <button class="seg-btn ${STATE.zapScope === "all" ? "active" : ""}" data-zscp="all">${I("globe", 15)} Všetky okruhy</button>
              <button class="seg-btn ${STATE.zapScope === "pick" ? "active" : ""}" data-zscp="pick">${I("grid", 15)} Konkrétny okruh</button>
            </div>
            ${
              STATE.zapScope === "pick"
                ? `<div class="picker-grid">
                    ${DATA.categories
                      .map(
                        (c, i) => `
                        <button class="pick-tile ${STATE.zapCat === c.id ? "on" : ""}" data-zcat="${H.escapeHtml(c.id)}">
                          <span class="pick-num">0${i + 1}</span>
                          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${H.escapeHtml(shortTitle(c))}</span>
                        </button>
                      `
                      )
                      .join("")}
                  </div>`
                : ""
            }
          </div>

          <button class="btn btn-primary btn-cta-lg" id="zGo">
            <span>Spustiť tréning</span>
            ${I("arrowRight", 18)}
          </button>
        </div>
      </div>
    `;

    root.querySelectorAll("[data-zst]").forEach((b) => (b.onclick = () => { STATE.zapStyle = b.dataset.zst; render(); }));
    root.querySelectorAll("[data-zcnt]").forEach((b) => (b.onclick = () => { STATE.zapCount = b.dataset.zcnt; render(); }));
    root.querySelectorAll("[data-ztmr]").forEach((b) => (b.onclick = () => { STATE.timerMode = b.dataset.ztmr; render(); }));
    root.querySelectorAll("[data-zscp]").forEach((b) => (b.onclick = () => { STATE.zapScope = b.dataset.zscp; render(); }));
    root.querySelectorAll("[data-zcat]").forEach((b) => (b.onclick = () => { STATE.zapCat = b.dataset.zcat; render(); }));

    document.getElementById("zGo").onclick = () => {
      const catId = STATE.zapScope === "all" ? "all" : STATE.zapCat;
      let pool = shuffle(DATA.questions.filter((q) => catId === "all" || q.c === catId));
      if (STATE.zapCount !== "all") pool = pool.slice(0, Number(STATE.zapCount) || 15);
      startZapQuiz(pool, catId === "all" ? "ZAP Mix" : catId, STATE.zapStyle, STATE.timerMode);
    };
  }

  function startZapQuiz(rawPool, title, style, timerMode) {
    stopTimer();
    const items = shuffle(rawPool).map((q) => prepareItem(q, style));
    STATE.quiz = { title, style, timerMode, items, index: 0, combo: 0, xpEarned: 0, elapsedSec: 0, remainingSec: timerMode === "countdown" ? items.length * 45 : 0 };
    STATE.view = "quiz_run";
    if (timerMode !== "none") {
      STATE.timerId = setInterval(() => {
        if (!STATE.quiz || STATE.view !== "quiz_run") return;
        STATE.quiz.elapsedSec += 1;
        if (STATE.quiz.timerMode === "countdown") {
          STATE.quiz.remainingSec -= 1;
          if (STATE.quiz.remainingSec <= 0) { finishZapQuiz(); return; }
        }
        const el = document.getElementById("zLiveTimer");
        if (el) el.textContent = STATE.quiz.timerMode === "countdown" ? fmtTime(STATE.quiz.remainingSec) : fmtTime(STATE.quiz.elapsedSec);
      }, 1000);
    }
    render();
  }

  function renderQuizRun(root) {
    const qz = STATE.quiz;
    const item = qz.items[qz.index];
    const total = qz.items.length;
    const letters = ["A", "B", "C"];
    const pct = Math.round(((qz.index + (item.answered ? 1 : 0)) / total) * 100);

    let body = "";
    if (item.modeStyle === "mcq") {
      body = `<div class="options-list">${item.options
        .map((opt, idx) => {
          let cls = "opt-btn";
          let b = letters[idx];
          if (item.answered) {
            if (idx === item.correctIdx) { cls += " correct"; b = "✓"; }
            else if (idx === item.choice) { cls += " wrong"; b = "✗"; }
          }
          const fmt = item.kind === "code_full" ? "```c\n" + opt + "\n```" : "`" + opt + "`";
          return `<button class="${cls}" data-zopt="${idx}" ${item.answered ? "disabled" : ""}><span class="opt-letter">${b}</span><span style="flex:1;min-width:0">${H.renderRichText(fmt)}</span></button>`;
        })
        .join("")}</div>`;
    } else {
      const isCode = item.kind === "code_full";
      body = `
        <textarea id="zapArea" class="code-area" rows="${isCode ? 9 : 3}" ${item.answered ? "disabled" : ""} placeholder="${isCode ? "void funkcia(...) {\n    \n}" : "Napíš odpoveď..."}">${H.escapeHtml(item.userText)}</textarea>
        ${!item.answered ? `<div style="margin-top:12px"><button class="btn btn-primary btn-sm" id="btnEvalOpen">Vyhodnotiť ${I("arrowRight", 14)}</button></div>` : ""}
      `;
    }

    const refFmt = item.kind === "code_full" ? "```c\n" + item.a_text + "\n```" : "`" + item.a_text + "`";

    root.innerHTML = `
      <div class="study-wrap">
        <div class="study-top">
          <button class="btn btn-ghost btn-sm" id="btnExitZ">${I("arrowLeft", 15)} Ukončiť</button>
          <div class="study-meta">
            <span class="meta-pill">${qz.index + 1}/${total}</span>
            ${qz.timerMode !== "none" ? `<span class="meta-pill">${I("clock", 13)} <span id="zLiveTimer">${qz.timerMode === "countdown" ? fmtTime(qz.remainingSec) : fmtTime(qz.elapsedSec)}</span></span>` : ""}
          </div>
        </div>
        <div class="thin-bar"><div class="thin-bar-fill" style="width:${pct}%"></div></div>
        <div class="glass-card">
          <div class="q-meta"><span>${H.escapeHtml(item.c)}</span></div>
          <div class="q-prompt">${H.renderRichText(item.q)}</div>
          ${body}
          ${
            item.answered
              ? `<div class="explain-box ${item.isCorrect ? "ok" : "bad"}">
                  <div style="margin-bottom:6px"><strong>Riešenie:</strong> ${H.renderRichText(refFmt)}</div>
                  <div>${H.renderRichText(item.e)}</div>
                 </div>
                 <div style="display:flex;justify-content:flex-end;margin-top:16px">
                  <button class="btn btn-primary btn-sm" id="btnNextZ">${qz.index === total - 1 ? "Výsledok" : "Ďalej"} ${I("arrowRight", 14)}</button>
                 </div>`
              : ""
          }
        </div>
      </div>
    `;

    document.getElementById("btnExitZ").onclick = () => { stopTimer(); STATE.view = "home"; render(); };
    root.querySelectorAll("[data-zopt]").forEach((b) => {
      b.onclick = () => {
        if (item.answered) return;
        item.choice = Number(b.dataset.zopt);
        item.answered = true;
        item.isCorrect = item.choice === item.correctIdx;
        onAns(item);
      };
    });

    const area = document.getElementById("zapArea");
    if (area && !item.answered) {
      area.focus();
      area.oninput = () => (item.userText = area.value);
      area.onkeydown = (e) => {
        if (e.key === "Tab" && item.kind === "code_full") {
          e.preventDefault();
          const s = area.selectionStart;
          area.value = area.value.slice(0, s) + "    " + area.value.slice(area.selectionEnd);
          area.selectionStart = area.selectionEnd = s + 4;
          item.userText = area.value;
        } else if (e.key === "Enter" && (item.kind !== "code_full" || e.ctrlKey) && !e.shiftKey) {
          e.preventDefault();
          evalOpen(item);
        }
      };
    }
    document.getElementById("btnEvalOpen")?.addEventListener("click", () => evalOpen(item));
    document.getElementById("btnNextZ")?.addEventListener("click", () => {
      if (qz.index < total - 1) { qz.index += 1; render(); }
      else finishZapQuiz();
    });
  }

  function evalOpen(item) {
    const area = document.getElementById("zapArea");
    if (area) item.userText = area.value;
    item.evalRes = H.evaluateOpenQuestion(item, item.userText);
    item.answered = true;
    item.isCorrect = item.evalRes.correct;
    onAns(item);
  }

  function onAns(item) {
    const qz = STATE.quiz;
    if (item.isCorrect) { qz.combo += 1; H.playSound("ok"); qz.xpEarned += H.awardXp(18, ""); }
    else { qz.combo = 0; H.playSound("bad"); }
    H.recordQuestionAttempt("zap", item.id, item.isCorrect, 0, qz.combo);
    render();
  }

  function finishZapQuiz() {
    stopTimer();
    const qz = STATE.quiz;
    const total = qz.items.length;
    const correct = qz.items.filter((x) => x.answered && x.isCorrect).length;
    qz.summary = { correct, total, pct: total ? Math.round((correct / total) * 100) : 0 };
    STATE.view = "quiz_result";
    render();
  }

  function renderQuizResult(root) {
    const { correct, total, pct } = STATE.quiz.summary;
    root.innerHTML = `
      <div class="launcher-wrap">
        <div class="glass-card" style="text-align:center;padding:38px">
          <div style="margin-bottom:12px">${Ring(pct, 76, 6, pct >= 60 ? "var(--success)" : "var(--danger)", `${pct}%`)}</div>
          <div style="font-size:22px;font-weight:800">Hotovo!</div>
          <p class="muted-sm" style="margin:6px 0 20px">Správne ${correct} z ${total} · +${STATE.quiz.xpEarned} XP</p>
          <button class="btn btn-primary" id="zHomeBtn">Späť na prehľad</button>
        </div>
      </div>
    `;
    document.getElementById("zHomeBtn").onclick = () => { STATE.quiz = null; STATE.view = "home"; render(); };
  }

  /* -------------------- FLASHCARDS -------------------- */
  function initFc() {
    STATE.fcDeck = shuffle(DATA.questions.filter((q) => STATE.fcCat === "all" || q.c === STATE.fcCat));
    STATE.fcIndex = 0;
    STATE.fcFlipped = false;
  }

  function renderFlashcards(root) {
    if (!STATE.fcDeck.length) initFc();
    const card = STATE.fcDeck[STATE.fcIndex];
    const ansFmt = card.kind === "code_full" ? "```c\n" + card.a_text + "\n```" : "`" + card.a_text + "`";

    root.innerHTML = `
      <div class="study-wrap">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px">
          <div class="pill-tabs" style="flex:1">
            <button class="pill-tab ${STATE.fcCat === "all" ? "active" : ""}" data-zfccat="all">Všetky</button>
            ${DATA.categories
              .map(
                (c) => `<button class="pill-tab ${STATE.fcCat === c.id ? "active" : ""}" data-zfccat="${H.escapeHtml(c.id)}">${H.escapeHtml(shortTitle(c))}</button>`
              )
              .join("")}
          </div>
          <span class="meta-pill">${STATE.fcIndex + 1} / ${STATE.fcDeck.length}</span>
        </div>

        <div class="flashcard-scene" id="zScene">
          <div class="flashcard-inner ${STATE.fcFlipped ? "is-flipped" : ""}" id="zInner">
            <div class="flashcard-face">
              <div class="q-meta"><span>${H.escapeHtml(card.c)}</span><span>Klikni pre otočenie</span></div>
              <div class="fc-question">${H.renderRichText(card.q)}</div>
              <div class="muted-sm" style="text-align:center">Otočiť kartu</div>
            </div>
            <div class="flashcard-face flashcard-back">
              <div class="q-meta"><span>Vzorové riešenie</span></div>
              <div style="margin:auto 0">${H.renderRichText(ansFmt)}<div class="muted-sm" style="margin-top:8px">${H.renderRichText(card.e)}</div></div>
              <div></div>
            </div>
          </div>
        </div>

        <div class="fc-actions">
          <button class="btn btn-danger" id="zBad">${I("x", 15)} Nevedel som</button>
          <button class="btn btn-secondary" id="zMid">Váhal som</button>
          <button class="btn btn-success" id="zGood">${I("check", 15)} Vedel som</button>
        </div>
      </div>
    `;
    root.querySelectorAll("[data-zfccat]").forEach((b) => {
      b.onclick = () => { STATE.fcCat = b.dataset.zfccat; initFc(); render(); };
    });
    document.getElementById("zScene").onclick = () => { STATE.fcFlipped = !STATE.fcFlipped; document.getElementById("zInner")?.classList.toggle("is-flipped", STATE.fcFlipped); };
    const rate = (ok) => {
      if (ok === true) { H.recordQuestionAttempt("zap", card.id, true, 0, 0); H.awardXp(14, ""); }
      else if (ok === false) { H.recordQuestionAttempt("zap", card.id, false, 0, 0); H.awardXp(3, ""); }
      else H.awardXp(8, "");
      STATE.fcIndex = (STATE.fcIndex + 1) % STATE.fcDeck.length;
      STATE.fcFlipped = false;
      render();
    };
    document.getElementById("zBad").onclick = () => rate(false);
    document.getElementById("zMid").onclick = () => rate(null);
    document.getElementById("zGood").onclick = () => rate(true);
  }

  /* -------------------- INFINITE RUN -------------------- */
  function nextInf(lastId) {
    const pool = DATA.questions.filter((q) => q.id !== lastId);
    return prepareItem(pool[Math.floor(Math.random() * pool.length)], "mcq");
  }

  function renderInfinite(root) {
    const u = H.getActiveUser();
    if (!STATE.infRun) {
      root.innerHTML = `
        <div class="launcher-wrap">
          <div class="glass-card" style="text-align:center;padding:36px">
            <div class="bento-icon ico-amber" style="margin:0 auto 14px">${I("infinity", 24)}</div>
            <h2 style="font-size:20px;font-weight:800;margin-bottom:6px">ZAP Infinite Run</h2>
            <p class="muted-sm" style="margin-bottom:22px">Survival s 3 životmi · Osobný rekord: <strong>${u.zap.bestInfinite || 0}</strong></p>
            <button class="btn btn-primary btn-cta-lg" id="zInfStart">Začať beh ${I("arrowRight", 18)}</button>
          </div>
        </div>`;
      document.getElementById("zInfStart").onclick = () => {
        STATE.infRun = { lives: 3, score: 0, combo: 0, xp: 0, over: false, current: nextInf(null) };
        render();
      };
      return;
    }
    const run = STATE.infRun;
    if (run.over) {
      root.innerHTML = `
        <div class="launcher-wrap"><div class="glass-card" style="text-align:center;padding:36px">
          <div class="bento-icon ico-amber" style="margin:0 auto 12px">${I("trophy", 24)}</div>
          <div style="font-size:28px;font-weight:800">${run.score} správnych</div>
          <p class="muted-sm" style="margin:8px 0 20px">+${run.xp} XP · Rekord ${u.zap.bestInfinite || 0}</p>
          <button class="btn btn-primary" id="zInfRetry">${I("rotate", 15)} Hrať znova</button>
        </div></div>`;
      document.getElementById("zInfRetry").onclick = () => { STATE.infRun = null; render(); };
      return;
    }
    const it = run.current;
    const letters = ["A", "B", "C"];
    root.innerHTML = `
      <div class="study-wrap">
        <div class="study-top">
          <button class="btn btn-ghost btn-sm" id="zInfEnd">${I("arrowLeft", 15)} Ukončiť</button>
          <div class="study-meta">
            <span class="meta-pill" style="color:var(--danger)">${I("heart", 14)} ${run.lives}/3</span>
            <span class="meta-pill">Skóre ${run.score}</span>
          </div>
        </div>
        <div class="glass-card">
          <div class="q-prompt">${H.renderRichText(it.q)}</div>
          <div class="options-list">
            ${it.options
              .map((opt, idx) => {
                let cls = "opt-btn";
                if (it.answered) {
                  if (idx === it.correctIdx) cls += " correct";
                  else if (idx === it.choice) cls += " wrong";
                }
                const fmt = it.kind === "code_full" ? "```c\n" + opt + "\n```" : "`" + opt + "`";
                return `<button class="${cls}" data-zi="${idx}" ${it.answered ? "disabled" : ""}><span class="opt-letter">${letters[idx]}</span><span style="flex:1;min-width:0">${H.renderRichText(fmt)}</span></button>`;
              })
              .join("")}
          </div>
          ${it.answered ? `<div class="explain-box">${H.renderRichText(it.e)}</div><div style="display:flex;justify-content:flex-end;margin-top:14px"><button class="btn btn-primary btn-sm" id="zInfNxt">Ďalej ${I("arrowRight", 14)}</button></div>` : ""}
        </div>
      </div>
    `;
    document.getElementById("zInfEnd").onclick = () => { run.over = true; render(); };
    root.querySelectorAll("[data-zi]").forEach((b) => {
      b.onclick = () => {
        if (it.answered) return;
        it.choice = Number(b.dataset.zi);
        it.answered = true;
        it.isCorrect = it.choice === it.correctIdx;
        if (it.isCorrect) {
          run.score++; run.combo++; H.playSound("ok"); run.xp += H.awardXp(14, "");
          if (run.score > (u.zap.bestInfinite || 0)) { u.zap.bestInfinite = run.score; H.saveStore(); }
        } else {
          run.combo = 0; run.lives--; H.playSound("bad");
        }
        H.recordQuestionAttempt("zap", it.id, it.isCorrect, 0, run.combo);
        render();
      };
    });
    document.getElementById("zInfNxt")?.addEventListener("click", () => {
      if (run.lives <= 0) run.over = true;
      else run.current = nextInf(it.id);
      render();
    });
  }

  /* -------------------- PROGRESS -------------------- */
  function renderProgress(root) {
    const u = H.getActiveUser();
    const masteredAll = DATA.questions.filter((q) => u.zap.items[q.id]?.lastOk && u.zap.items[q.id]?.ok > 0).length;
    const pctAll = Math.round((masteredAll / DATA.questions.length) * 100);

    root.innerHTML = `
      <div class="sec-header" style="margin-bottom:16px">
        <div style="display:flex;align-items:center;gap:12px">
          ${Ring(pctAll, 48, 4.5, "var(--primary)", `${pctAll}%`)}
          <div>
            <div style="font-size:17px;font-weight:800">ZAP Progress · ${H.escapeHtml(u.name)}</div>
            <div class="muted-sm">${masteredAll} z ${DATA.questions.length} úloh zvládnutých</div>
          </div>
        </div>
      </div>

      <div class="list-card">
        ${DATA.categories
          .map((cat, i) => {
            const st = getZapCatStats(u, cat.id);
            return `
              <div class="bar-row" data-ztr="${H.escapeHtml(cat.id)}">
                <span class="ch-num">0${i + 1}</span>
                <div style="flex:1;font-weight:600">${H.escapeHtml(shortTitle(cat))}</div>
                <span class="muted-sm" style="width:52px;text-align:right">${st.acc !== null ? `${st.acc} %` : "—"}</span>
                <div class="bar-track"><div class="bar-fill" style="width:${st.pct}%;background:${st.color}"></div></div>
                <span class="muted-sm" style="width:44px;text-align:right">${st.mastered}/${st.total}</span>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
    root.querySelectorAll("[data-ztr]").forEach((el) => {
      el.onclick = () => startZapQuiz(DATA.questions.filter((q) => q.c === el.dataset.ztr), el.dataset.ztr, "open", "stopwatch");
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("zapBrandHome").onclick = () => { stopTimer(); STATE.view = "home"; render(); };
    document.querySelectorAll("#zapNav .nav-link").forEach((b) => (b.onclick = () => { stopTimer(); STATE.view = b.dataset.view; render(); }));
    document.getElementById("userProfileBtn").onclick = () => H.openProfileModal(render);
    document.getElementById("themeToggleBtn").onclick = () => { H.toggleColorMode(); syncTopbar(); };
    render();
    H.ensureOnboarded(render);
  });
})();
