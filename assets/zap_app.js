/* ==========================================================================
   ZAP Minimalist Separate Subpage
   ========================================================================== */
(function () {
  "use strict";

  const H = window.StudyHub;
  const DATA = window.ZAP_DATA;

  const STATE = {
    view: "home",
    zapStyle: "open",
    zapCat: "all",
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
    const acc = attSum > 0 ? Math.round((okSum / attSum) * 100) : null;
    const dot = !seen ? "dot-new" : acc >= 80 ? "dot-strong" : acc < 60 ? "dot-weak" : "dot-mid";
    return { total: qs.length, mastered, acc, dot };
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

  function renderHome(root) {
    const u = H.getActiveUser();
    const lv = H.getLevelInfo(u.xp);
    const masteredAll = DATA.questions.filter((q) => u.zap.items[q.id]?.lastOk && u.zap.items[q.id]?.ok > 0).length;

    root.innerHTML = `
      <section class="status-strip">
        <div class="status-user">
          <div>
            <div style="font-weight:600;font-size:14.5px">${H.escapeHtml(u.name)} <span class="muted-sm" style="font-weight:400">· ZAP podstránka</span></div>
            <div class="status-xp-wrap"><div class="xp-track"><div class="xp-fill" style="width:${lv.pct}%"></div></div></div>
          </div>
        </div>
        <div class="status-metrics">
          <span>Level <span class="metric-val">${lv.level}</span></span>
          <span>ZAP zvládnuté <span class="metric-val">${masteredAll}/${DATA.questions.length}</span></span>
        </div>
      </section>

      <section class="modes-grid">
        <div class="mode-card primary-card" id="zapQuickCode">
          <div><div class="mode-title">Písanie kódu a odpovedí</div><div class="mode-desc">Karel a jazyk C · vyhodnotenie výrazov</div></div>
          <span class="mode-arrow">→</span>
        </div>
        <div class="mode-card" id="zapQuickAbc">
          <div><div class="mode-title">Kvíz A/B/C</div><div class="mode-desc">Rýchly výber možností s časovačom</div></div>
          <span class="mode-arrow">→</span>
        </div>
        <div class="mode-card" id="zapQuickFc">
          <div><div class="mode-title">Flashcards</div><div class="mode-desc">Otáčacie kartičky so vzorovým kódom</div></div>
          <span class="mode-arrow">→</span>
        </div>
        <div class="mode-card" id="zapQuickInf">
          <div><div class="mode-title">Infinite Run</div><div class="mode-desc">Survival beh · rekord ${u.zap.bestInfinite || 0}</div></div>
          <span class="mode-arrow">→</span>
        </div>
      </section>

      <div class="section-head"><span class="section-title">Okruhy ZAP (${DATA.questions.length} úloh)</span></div>
      <div class="list-card">
        ${DATA.categories
          .map((cat, i) => {
            const st = getZapCatStats(u, cat.id);
            const pct = Math.round((st.mastered / st.total) * 100);
            return `
              <div class="topic-row">
                <div class="topic-left" data-zopen="${H.escapeHtml(cat.id)}">
                  <span class="topic-idx">0${i + 1}</span>
                  <span class="topic-title">${H.escapeHtml(cat.title)}</span>
                </div>
                <div class="topic-right">
                  <button class="btn btn-ghost btn-sm" data-zabc="${H.escapeHtml(cat.id)}">A/B/C</button>
                  <span class="dot ${st.dot}"></span>
                  <div class="mini-progress"><div class="mini-progress-fill" style="width:${pct}%"></div></div>
                  <span class="topic-count">${st.mastered}/${st.total}</span>
                </div>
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
    root.querySelectorAll("[data-zabc]").forEach((b) => (b.onclick = () => startZapQuiz(DATA.questions.filter((q) => q.c === b.dataset.zabc), `${b.dataset.zabc} (A/B/C)`, "mcq", "stopwatch")));
  }

  function renderTrainerSetup(root) {
    root.innerHTML = `
      <div class="study-wrap">
        <div class="card">
          <h2 style="font-size:17px;font-weight:600;margin-bottom:16px">Nastavenie ZAP tréningu</h2>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-bottom:18px">
            <div>
              <label class="muted-sm" style="display:block;margin-bottom:5px">Okruh</label>
              <select class="inp-select" style="width:100%" id="zCat">
                <option value="all" ${STATE.zapCat === "all" ? "selected" : ""}>Všetky okruhy</option>
                ${DATA.categories.map((c) => `<option value="${H.escapeHtml(c.id)}" ${STATE.zapCat === c.id ? "selected" : ""}>${H.escapeHtml(c.title)}</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="muted-sm" style="display:block;margin-bottom:5px">Forma</label>
              <select class="inp-select" style="width:100%" id="zStyle">
                <option value="open" ${STATE.zapStyle === "open" ? "selected" : ""}>Dopisovanie kódu</option>
                <option value="mcq" ${STATE.zapStyle === "mcq" ? "selected" : ""}>Výber A/B/C</option>
              </select>
            </div>
            <div>
              <label class="muted-sm" style="display:block;margin-bottom:5px">Počet</label>
              <select class="inp-select" style="width:100%" id="zCnt">
                <option value="10" ${STATE.zapCount === "10" ? "selected" : ""}>10 úloh</option>
                <option value="15" ${STATE.zapCount === "15" ? "selected" : ""}>15 úloh</option>
                <option value="20" ${STATE.zapCount === "20" ? "selected" : ""}>20 úloh</option>
                <option value="all" ${STATE.zapCount === "all" ? "selected" : ""}>Všetky</option>
              </select>
            </div>
            <div>
              <label class="muted-sm" style="display:block;margin-bottom:5px">Čas</label>
              <select class="inp-select" style="width:100%" id="zTmr">
                <option value="stopwatch" ${STATE.timerMode === "stopwatch" ? "selected" : ""}>Stopky</option>
                <option value="countdown" ${STATE.timerMode === "countdown" ? "selected" : ""}>Odpočet</option>
                <option value="none" ${STATE.timerMode === "none" ? "selected" : ""}>Bez času</option>
              </select>
            </div>
          </div>
          <button class="btn btn-primary" style="width:100%" id="zGo">Spustiť</button>
        </div>
      </div>
    `;
    document.getElementById("zCat").onchange = (e) => (STATE.zapCat = e.target.value);
    document.getElementById("zStyle").onchange = (e) => (STATE.zapStyle = e.target.value);
    document.getElementById("zCnt").onchange = (e) => (STATE.zapCount = e.target.value);
    document.getElementById("zTmr").onchange = (e) => (STATE.timerMode = e.target.value);
    document.getElementById("zGo").onclick = () => {
      let pool = shuffle(DATA.questions.filter((q) => STATE.zapCat === "all" || q.c === STATE.zapCat));
      if (STATE.zapCount !== "all") pool = pool.slice(0, Number(STATE.zapCount) || 15);
      startZapQuiz(pool, STATE.zapCat === "all" ? "ZAP Mix" : STATE.zapCat, STATE.zapStyle, STATE.timerMode);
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
        <textarea id="zapArea" class="code-area" rows="${isCode ? 9 : 3}" ${item.answered ? "disabled" : ""} placeholder="${isCode ? "void funkcia(...) {\n    \n}" : "Odpoveď..."}">${H.escapeHtml(item.userText)}</textarea>
        ${!item.answered ? `<div style="margin-top:10px"><button class="btn btn-primary btn-sm" id="btnEvalOpen">Vyhodnotiť</button></div>` : ""}
      `;
    }

    const refFmt = item.kind === "code_full" ? "```c\n" + item.a_text + "\n```" : "`" + item.a_text + "`";

    root.innerHTML = `
      <div class="study-wrap">
        <div class="study-top">
          <button class="btn btn-ghost btn-sm" id="btnExitZ">← Ukončiť</button>
          <div class="study-meta">
            <span>${qz.index + 1}/${total}</span>
            ${qz.timerMode !== "none" ? `<span id="zLiveTimer">${qz.timerMode === "countdown" ? fmtTime(qz.remainingSec) : fmtTime(qz.elapsedSec)}</span>` : ""}
          </div>
        </div>
        <div class="thin-bar"><div class="thin-bar-fill" style="width:${pct}%"></div></div>
        <div class="card">
          <div class="q-meta"><span>${H.escapeHtml(item.c)}</span></div>
          <div class="q-prompt">${H.renderRichText(item.q)}</div>
          ${body}
          ${
            item.answered
              ? `<div class="explain-box ${item.isCorrect ? "ok" : "bad"}">
                  <div style="margin-bottom:6px"><strong>Riešenie:</strong> ${H.renderRichText(refFmt)}</div>
                  <div>${H.renderRichText(item.e)}</div>
                 </div>
                 <div style="display:flex;justify-content:flex-end;margin-top:14px">
                  <button class="btn btn-primary btn-sm" id="btnNextZ">${qz.index === total - 1 ? "Výsledok →" : "Ďalej →"}</button>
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
      <div class="study-wrap">
        <div class="card" style="text-align:center;padding:34px">
          <div style="font-size:24px;font-weight:700">${pct} %</div>
          <p class="muted-sm" style="margin:6px 0 18px">Správne ${correct} z ${total} · +${STATE.quiz.xpEarned} XP</p>
          <button class="btn btn-primary" id="zHomeBtn">Späť na prehľad</button>
        </div>
      </div>
    `;
    document.getElementById("zHomeBtn").onclick = () => { STATE.quiz = null; STATE.view = "home"; render(); };
  }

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
        <div class="toolbar">
          <select class="inp-select" id="zFcSel">
            <option value="all" ${STATE.fcCat === "all" ? "selected" : ""}>Všetky okruhy</option>
            ${DATA.categories.map((c) => `<option value="${H.escapeHtml(c.id)}" ${STATE.fcCat === c.id ? "selected" : ""}>${H.escapeHtml(c.title)}</option>`).join("")}
          </select>
          <span class="muted-sm">${STATE.fcIndex + 1} / ${STATE.fcDeck.length}</span>
        </div>

        <div class="flashcard-scene" id="zScene">
          <div class="flashcard-inner ${STATE.fcFlipped ? "is-flipped" : ""}" id="zInner">
            <div class="flashcard-face">
              <div class="q-meta"><span>${H.escapeHtml(card.c)}</span><span>Klikni pre otočenie</span></div>
              <div class="fc-question">${H.renderRichText(card.q)}</div>
              <div class="muted-sm" style="text-align:center">Otočiť</div>
            </div>
            <div class="flashcard-face flashcard-back">
              <div class="q-meta"><span>Riešenie</span></div>
              <div style="margin:auto 0">${H.renderRichText(ansFmt)}<div class="muted-sm" style="margin-top:8px">${H.renderRichText(card.e)}</div></div>
              <div></div>
            </div>
          </div>
        </div>

        <div class="fc-actions">
          <button class="btn btn-danger" id="zBad">Nevedel som</button>
          <button class="btn btn-secondary" id="zMid">Váhal som</button>
          <button class="btn btn-success" id="zGood">Vedel som</button>
        </div>
      </div>
    `;
    document.getElementById("zFcSel").onchange = (e) => { STATE.fcCat = e.target.value; initFc(); render(); };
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

  function nextInf(lastId) {
    const pool = DATA.questions.filter((q) => q.id !== lastId);
    return prepareItem(pool[Math.floor(Math.random() * pool.length)], "mcq");
  }

  function renderInfinite(root) {
    const u = H.getActiveUser();
    if (!STATE.infRun) {
      root.innerHTML = `
        <div class="study-wrap"><div class="card">
          <h2 style="font-size:18px;margin-bottom:6px">ZAP Infinite Run</h2>
          <p class="muted-sm" style="margin-bottom:16px">Survival s 3 životmi. Rekord: ${u.zap.bestInfinite || 0}.</p>
          <button class="btn btn-primary" id="zInfStart">Začať beh</button>
        </div></div>`;
      document.getElementById("zInfStart").onclick = () => {
        STATE.infRun = { lives: 3, score: 0, combo: 0, xp: 0, over: false, current: nextInf(null) };
        render();
      };
      return;
    }
    const run = STATE.infRun;
    if (run.over) {
      root.innerHTML = `
        <div class="study-wrap"><div class="card" style="text-align:center;padding:34px">
          <div style="font-size:26px;font-weight:700">${run.score} správnych</div>
          <p class="muted-sm" style="margin:8px 0 18px">+${run.xp} XP · Rekord ${u.zap.bestInfinite || 0}</p>
          <button class="btn btn-primary" id="zInfRetry">Znova</button>
        </div></div>`;
      document.getElementById("zInfRetry").onclick = () => { STATE.infRun = null; render(); };
      return;
    }
    const it = run.current;
    const letters = ["A", "B", "C"];
    root.innerHTML = `
      <div class="study-wrap">
        <div class="study-top">
          <button class="btn btn-ghost btn-sm" id="zInfEnd">Ukončiť</button>
          <div class="study-meta"><span>Životy ${run.lives}/3</span><span>Skóre ${run.score}</span></div>
        </div>
        <div class="card">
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
          ${it.answered ? `<div class="explain-box">${H.renderRichText(it.e)}</div><div style="display:flex;justify-content:flex-end;margin-top:14px"><button class="btn btn-primary btn-sm" id="zInfNxt">Ďalej →</button></div>` : ""}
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

  function renderProgress(root) {
    const u = H.getActiveUser();
    root.innerHTML = `
      <div class="section-head"><span style="font-size:17px;font-weight:600">ZAP Progress · ${H.escapeHtml(u.name)}</span></div>
      <div class="list-card">
        ${DATA.categories
          .map((cat, i) => {
            const st = getZapCatStats(u, cat.id);
            return `
              <div class="topic-row">
                <div class="topic-left"><span class="topic-idx">0${i + 1}</span><span class="topic-title">${H.escapeHtml(cat.title)}</span></div>
                <div class="topic-right">
                  <span class="muted-sm">${st.acc !== null ? st.acc + " %" : "—"}</span>
                  <span class="dot ${st.dot}"></span>
                  <span class="topic-count">${st.mastered}/${st.total}</span>
                </div>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("zapBrandHome").onclick = () => { stopTimer(); STATE.view = "home"; render(); };
    document.querySelectorAll("#zapNav .nav-link").forEach((b) => (b.onclick = () => { stopTimer(); STATE.view = b.dataset.view; render(); }));
    document.getElementById("userProfileBtn").onclick = () => H.openProfileModal(render);
    document.getElementById("themeToggleBtn").onclick = () => { H.toggleColorMode(); syncTopbar(); };
    render();
  });
})();
