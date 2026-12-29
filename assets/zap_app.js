/* ==========================================================================
   ZAP Separate Subpage — Code/Open Trainer, A/B/C Quiz, Flashcards,
   Infinite Run & Per-User ZAP Progress Analytics
   ========================================================================== */
(function () {
  "use strict";

  const H = window.StudyHub;
  const DATA = window.ZAP_DATA;

  const STATE = {
    view: "home", // 'home' | 'trainer' | 'quiz_run' | 'quiz_result' | 'flashcards' | 'infinite' | 'progress'
    zapStyle: "open",        // 'open' (písanie kódu/odpovedí) | 'mcq' (výber A/B/C)
    zapCat: "all",
    zapCount: "15",
    timerMode: "stopwatch",  // 'stopwatch' | 'countdown' | 'none'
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
    if (STATE.timerId) {
      clearInterval(STATE.timerId);
      STATE.timerId = null;
    }
  }

  function getCat(cid) {
    return DATA.categories.find((c) => c.id === cid) || { id: cid, title: cid, icon: "💻" };
  }

  function getZapCatStats(u, catId) {
    const qs = DATA.questions.filter((q) => q.c === catId);
    let mastered = 0;
    let seen = 0;
    let okSum = 0;
    let attSum = 0;
    for (const q of qs) {
      const r = u.zap.items[q.id];
      if (r && (r.ok > 0 || r.fail > 0)) {
        seen++;
        okSum += r.ok;
        attSum += r.ok + r.fail;
        if (r.lastOk && r.ok > 0) mastered++;
      }
    }
    const acc = attSum > 0 ? Math.round((okSum / attSum) * 100) : null;
    let status = { cls: "str-new", label: "Netrénované" };
    if (seen > 0) {
      status =
        acc >= 80
          ? { cls: "str-strong", label: `🟢 Ide ti to (${acc} %)` }
          : acc < 60
          ? { cls: "str-weak", label: `🔴 Slabé miesto (${acc} %)` }
          : { cls: "str-mid", label: `🟡 Rozpracované (${acc} %)` };
    }
    return { total: qs.length, mastered, seen, acc, status };
  }

  function prepareItem(q, style) {
    if (style === "mcq") {
      const perm = shuffle([0, 1, 2]);
      return {
        ...q,
        modeStyle: "mcq",
        options: perm.map((i) => q.o[i]),
        correctIdx: perm.indexOf(0),
        answered: false,
        choice: null,
        isCorrect: false,
      };
    }
    return {
      ...q,
      modeStyle: "open",
      answered: false,
      userText: "",
      evalRes: null,
      isCorrect: false,
    };
  }

  function syncTopbar() {
    const u = H.getActiveUser();
    const lv = H.getLevelInfo(u.xp);
    document.getElementById("topCrystals").textContent = u.crystals;
    document.getElementById("topUserAvatar").textContent = u.avatar;
    document.getElementById("topUserName").textContent = u.name;
    document.getElementById("topUserLvl").textContent = `Lv. ${lv.level} • ${lv.pct}%`;
    document.getElementById("themeToggleBtn").textContent = H.STORE.colorMode === "dark" ? "☀️" : "🌙";

    document.querySelectorAll("#zapNav .nav-pill").forEach((btn) => {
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
      case "home":
        renderHome(root);
        break;
      case "trainer":
        renderTrainerSetup(root);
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
      default:
        renderHome(root);
    }
  }

  function renderHome(root) {
    const u = H.getActiveUser();
    const lv = H.getLevelInfo(u.xp);
    const masteredAll = DATA.questions.filter((q) => u.zap.items[q.id]?.lastOk && u.zap.items[q.id]?.ok > 0).length;
    const weakQs = DATA.questions.filter((q) => {
      const r = u.zap.items[q.id];
      return r && (!r.lastOk || r.fail > r.ok);
    });

    root.innerHTML = `
      <div class="toolbar-card" style="justify-content:space-between;margin-bottom:20px">
        <div style="display:flex;align-items:center;gap:14px">
          <span style="font-size:30px">${u.avatar}</span>
          <div>
            <div style="font-weight:800;font-size:16px">${H.escapeHtml(u.name)} • Level ${lv.level} (${H.escapeHtml(
      lv.rankTitle
    )})</div>
            <div class="muted-sm">Oddelená ZAP podstránka • Zvládnuté úlohy ZAP: ${masteredAll} / ${
      DATA.questions.length
    } • XP sa pripočítava do tvojho profilu</div>
          </div>
        </div>
        <a href="index.html" class="btn btn-secondary btn-sm">← Vrátiť sa na hlavnú stránku ZIM</a>
      </div>

      <section class="modes-grid">
        <div class="mode-card highlight" id="zapQuickCode">
          <div>
            <span class="mode-tag">⌨️ Písanie kódu &amp; pojmov</span>
            <div class="mode-title">ZAP Zápočtový tréning</div>
            <p class="mode-desc">Dopisovanie výrazov, podmienok a celých funkcií v C / Karelovi s inteligentným vyhodnotením.</p>
          </div>
          <div class="mode-cta">Spustiť písanie kódu →</div>
        </div>

        <div class="mode-card" id="zapQuickAbc">
          <div>
            <span class="mode-tag">🅰️ Rýchly A/B/C Kvíz</span>
            <div class="mode-title">ZAP Kvíz na A/B/C</div>
            <p class="mode-desc">Precvičuj si syntax C a Karela formou rýchleho výberu A/B/C so stopkami alebo časovým limitom.</p>
          </div>
          <div class="mode-cta">Spustiť A/B/C kvíz →</div>
        </div>

        <div class="mode-card" id="zapQuickFc">
          <div>
            <span class="mode-tag">🃏 3D Kartičky</span>
            <div class="mode-title">ZAP Flashcards</div>
            <p class="mode-desc">Otáčacie kartičky so vzorovými funkciami v jazyku C a podrobným vysvetlením.</p>
          </div>
          <div class="mode-cta">Otvoriť kartičky →</div>
        </div>

        <div class="mode-card" id="zapQuickInf">
          <div>
            <span class="mode-tag">♾️ Combo Beh</span>
            <div class="mode-title">ZAP Infinite Run</div>
            <p class="mode-desc">Nekonečný A/B/C beh cez otázky zo ZAP (Rekord: ${u.zap.bestInfinite || 0}).</p>
          </div>
          <div class="mode-cta">Štart Infinite Run →</div>
        </div>
      </section>

      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
        <h2 style="font-size:18px">💻 Okruhy predmetu ZAP (${DATA.questions.length} úloh)</h2>
        ${
          weakQs.length > 0
            ? `<button class="btn btn-danger btn-sm" id="zapFixWeakBtn">🔴 Opraviť moje ZAP chyby (${weakQs.length})</button>`
            : ""
        }
      </div>

      <section class="topics-grid">
        ${DATA.categories
          .map((cat) => {
            const st = getZapCatStats(u, cat.id);
            const pct = Math.round((st.mastered / st.total) * 100);
            return `
              <div class="topic-card">
                <div class="topic-strip" style="background:var(--primary)"></div>
                <div>
                  <div class="topic-header">
                    <div style="display:flex;align-items:center;gap:11px">
                      <div class="topic-icon-box">${cat.icon}</div>
                      <div>
                        <div style="font-size:11px;font-weight:800;color:var(--primary)">ZAP OKRUH</div>
                        <div style="font-size:15.5px;font-weight:800">${H.escapeHtml(cat.title)}</div>
                      </div>
                    </div>
                    <span class="strength-pill ${st.status.cls}">${st.status.label}</span>
                  </div>
                  <p class="muted-sm" style="margin-top:10px">${H.escapeHtml(cat.desc)}</p>
                </div>
                <div>
                  <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;color:var(--text-muted);margin-bottom:5px">
                    <span>Zvládnuté: ${st.mastered} / ${st.total}</span>
                    <span>${pct} %</span>
                  </div>
                  <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                  <div style="display:flex;gap:8px;margin-top:12px">
                    <button class="btn btn-ghost btn-sm" style="flex:1" data-zapcatabc="${H.escapeHtml(cat.id)}">🅰️ A/B/C</button>
                    <button class="btn btn-primary btn-sm" style="flex:1" data-zapcatopen="${H.escapeHtml(cat.id)}">⌨️ Dopisovanie →</button>
                  </div>
                </div>
              </div>
            `;
          })
          .join("")}
      </section>
    `;

    document.getElementById("zapQuickCode").onclick = () => {
      STATE.zapStyle = "open";
      startZapQuiz(shuffle(DATA.questions).slice(0, 15), "ZAP — Písanie kódu & odpovedí", "open", "stopwatch");
    };
    document.getElementById("zapQuickAbc").onclick = () => {
      STATE.zapStyle = "mcq";
      startZapQuiz(shuffle(DATA.questions).slice(0, 20), "ZAP — Rýchly A/B/C Kvíz", "mcq", "stopwatch");
    };
    document.getElementById("zapQuickFc").onclick = () => {
      initFc();
      STATE.view = "flashcards";
      render();
    };
    document.getElementById("zapQuickInf").onclick = () => {
      STATE.view = "infinite";
      render();
    };
    document.getElementById("zapFixWeakBtn")?.addEventListener("click", () => {
      startZapQuiz(weakQs, `Oprava chýb ZAP (${weakQs.length})`, STATE.zapStyle, "stopwatch");
    });

    root.querySelectorAll("[data-zapcatopen]").forEach((b) => {
      b.onclick = () => {
        const cid = b.dataset.zapcatopen;
        startZapQuiz(DATA.questions.filter((q) => q.c === cid), cid, "open", "stopwatch");
      };
    });
    root.querySelectorAll("[data-zapcatabc]").forEach((b) => {
      b.onclick = () => {
        const cid = b.dataset.zapcatabc;
        startZapQuiz(DATA.questions.filter((q) => q.c === cid), `${cid} (A/B/C)`, "mcq", "stopwatch");
      };
    });
  }

  function renderTrainerSetup(root) {
    root.innerHTML = `
      <div class="study-shell">
        <div class="q-card">
          <h2 style="font-size:20px;margin-bottom:6px">⌨️ Nastavenie ZAP Tréningu &amp; Kvízu</h2>
          <p class="muted-sm" style="margin-bottom:18px">Zvoľ okruh, formu odpovedania (písanie kódu vs. výber A/B/C) a časovač.</p>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin-bottom:20px">
            <div>
              <label class="ctrl-label" style="display:block;margin-bottom:6px">Okruh otázok</label>
              <select class="inp-select" style="width:100%" id="zCfgCat">
                <option value="all" ${STATE.zapCat === "all" ? "selected" : ""}>Všetky okruhy ZAP (${DATA.questions.length})</option>
                ${DATA.categories
                  .map(
                    (c) =>
                      `<option value="${H.escapeHtml(c.id)}" ${STATE.zapCat === c.id ? "selected" : ""}>${H.escapeHtml(
                        c.title
                      )}</option>`
                  )
                  .join("")}
              </select>
            </div>
            <div>
              <label class="ctrl-label" style="display:block;margin-bottom:6px">Forma testovania</label>
              <select class="inp-select" style="width:100%" id="zCfgStyle">
                <option value="open" ${STATE.zapStyle === "open" ? "selected" : ""}>⌨️ Dopisovanie odpovede / C kódu</option>
                <option value="mcq" ${STATE.zapStyle === "mcq" ? "selected" : ""}>🅰️ Výber z možností A/B/C</option>
              </select>
            </div>
            <div>
              <label class="ctrl-label" style="display:block;margin-bottom:6px">Počet úloh</label>
              <select class="inp-select" style="width:100%" id="zCfgCount">
                <option value="10" ${STATE.zapCount === "10" ? "selected" : ""}>10 úloh</option>
                <option value="15" ${STATE.zapCount === "15" ? "selected" : ""}>15 úloh</option>
                <option value="20" ${STATE.zapCount === "20" ? "selected" : ""}>20 úloh</option>
                <option value="all" ${STATE.zapCount === "all" ? "selected" : ""}>Všetky v okruhu</option>
              </select>
            </div>
            <div>
              <label class="ctrl-label" style="display:block;margin-bottom:6px">Časovač</label>
              <select class="inp-select" style="width:100%" id="zCfgTimer">
                <option value="stopwatch" ${STATE.timerMode === "stopwatch" ? "selected" : ""}>⏱ Stopky</option>
                <option value="countdown" ${STATE.timerMode === "countdown" ? "selected" : ""}>⏳ Odpočet (45s / úloha)</option>
                <option value="none" ${STATE.timerMode === "none" ? "selected" : ""}>🧘 Bez merania času</option>
              </select>
            </div>
          </div>

          <button class="btn btn-primary" style="width:100%;padding:12px" id="btnStartZapCfg">🚀 Spustiť tréning ZAP</button>
        </div>
      </div>
    `;

    document.getElementById("zCfgCat").onchange = (e) => (STATE.zapCat = e.target.value);
    document.getElementById("zCfgStyle").onchange = (e) => (STATE.zapStyle = e.target.value);
    document.getElementById("zCfgCount").onchange = (e) => (STATE.zapCount = e.target.value);
    document.getElementById("zCfgTimer").onchange = (e) => (STATE.timerMode = e.target.value);
    document.getElementById("btnStartZapCfg").onclick = () => {
      let pool = DATA.questions.filter((q) => STATE.zapCat === "all" || q.c === STATE.zapCat);
      pool = shuffle(pool);
      if (STATE.zapCount !== "all") pool = pool.slice(0, Number(STATE.zapCount) || 15);
      startZapQuiz(pool, STATE.zapCat === "all" ? "ZAP Mix" : STATE.zapCat, STATE.zapStyle, STATE.timerMode);
    };
  }

  function startZapQuiz(rawPool, title, style, timerMode) {
    stopTimer();
    const items = shuffle(rawPool).map((q) => prepareItem(q, style));
    const limit = timerMode === "countdown" ? items.length * 45 : 0;
    STATE.quiz = {
      title,
      style,
      timerMode,
      items,
      index: 0,
      combo: 0,
      xpEarned: 0,
      elapsedSec: 0,
      remainingSec: limit,
    };
    STATE.view = "quiz_run";
    if (timerMode !== "none") {
      STATE.timerId = setInterval(() => {
        if (!STATE.quiz || STATE.view !== "quiz_run") return;
        STATE.quiz.elapsedSec += 1;
        if (STATE.quiz.timerMode === "countdown") {
          STATE.quiz.remainingSec -= 1;
          if (STATE.quiz.remainingSec <= 0) {
            finishZapQuiz();
            return;
          }
        }
        const el = document.getElementById("zapTimerChip");
        if (el) {
          el.textContent =
            STATE.quiz.timerMode === "countdown"
              ? `⏳ ${fmtTime(STATE.quiz.remainingSec)}`
              : `⏱ ${fmtTime(STATE.quiz.elapsedSec)}`;
        }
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
      body = `
        <div class="options-list">
          ${item.options
            .map((opt, idx) => {
              let cls = "opt-btn";
              let b = letters[idx];
              if (item.answered) {
                if (idx === item.correctIdx) {
                  cls += " correct";
                  b = "✓";
                } else if (idx === item.choice) {
                  cls += " wrong";
                  b = "✗";
                }
              }
              const formatted = item.kind === "code_full" ? "```c\n" + opt + "\n```" : "`" + opt + "`";
              return `<button class="${cls}" data-zopt="${idx}" ${item.answered ? "disabled" : ""}><span class="opt-letter">${b}</span><span style="flex:1;min-width:0">${H.renderRichText(
                formatted
              )}</span></button>`;
            })
            .join("")}
        </div>
      `;
    } else {
      const isCode = item.kind === "code_full";
      body = `
        <div class="muted-sm" style="margin-bottom:8px">
          ${
            isCode
              ? "Napíš funkciu v C (Tab = 4 medzery, Ctrl+Enter = odoslať):"
              : "Napíš odpoveď alebo príkaz v C (Enter = odoslať):"
          }
        </div>
        <textarea id="zapOpenArea" class="code-area" rows="${isCode ? 9 : 3}" ${
        item.answered ? "disabled" : ""
      } placeholder="${isCode ? "void funkcia(...) {\n    \n}" : "Tvoja odpoveď..."}">${H.escapeHtml(
        item.userText
      )}</textarea>
        ${
          !item.answered
            ? `<div style="margin-top:12px"><button class="btn btn-primary" id="btnEvalZapOpen">Vyhodnotiť odpoveď</button></div>`
            : ""
        }
      `;
    }

    let fb = "";
    if (item.answered) {
      const refFmt = item.kind === "code_full" ? "```c\n" + item.a_text + "\n```" : "`" + item.a_text + "`";
      const missingHtml =
        item.evalRes && !item.isCorrect && item.evalRes.missing?.length
          ? `<div style="margin-bottom:6px"><strong>Chýbajúce časti:</strong> ${H.escapeHtml(
              item.evalRes.missing.join(", ")
            )}</div>`
          : "";
      fb = `
        <div class="explain-box ${item.isCorrect ? "ok" : "bad"}">
          <div style="font-weight:800;margin-bottom:6px;color:${
            item.isCorrect ? "var(--success)" : "var(--danger)"
          }">
            ${item.isCorrect ? "✓ Správne!" : "✗ Nesprávne"}
          </div>
          ${missingHtml}
          <div style="margin-bottom:8px"><strong>Vzorové riešenie:</strong> ${H.renderRichText(refFmt)}</div>
          <div>${H.renderRichText(item.e)}</div>
        </div>
      `;
    }

    root.innerHTML = `
      <div class="study-shell">
        <div class="hud-bar">
          <button class="btn btn-ghost btn-sm" id="btnExitZapQ">← Ukončiť</button>
          <div class="hud-chips">
            ${qz.combo >= 2 ? `<span class="hud-chip combo-hot">🔥 ${qz.combo}x Combo</span>` : ""}
            <span class="hud-chip">Úloha ${qz.index + 1}/${total}</span>
            ${
              qz.timerMode !== "none"
                ? `<span class="hud-chip" id="zapTimerChip">${
                    qz.timerMode === "countdown" ? "⏳ " + fmtTime(qz.remainingSec) : "⏱ " + fmtTime(qz.elapsedSec)
                  }</span>`
                : ""
            }
          </div>
        </div>
        <div class="progress-track" style="height:8px;margin-bottom:18px"><div class="progress-fill" style="width:${pct}%"></div></div>
        <div class="q-card">
          <span class="rank-badge">${H.escapeHtml(item.c)}</span>
          <div class="q-text">${H.renderRichText(item.q)}</div>
          ${body}
          ${fb}
          ${
            item.answered
              ? `<div style="display:flex;justify-content:flex-end;margin-top:16px">
                  <button class="btn btn-primary" id="btnNextZapQ">${
                    qz.index === total - 1 ? "Zobraziť výsledok →" : "Ďalšia úloha →"
                  }</button>
                 </div>`
              : ""
          }
        </div>
      </div>
    `;

    document.getElementById("btnExitZapQ").onclick = () => {
      stopTimer();
      STATE.view = "home";
      render();
    };

    root.querySelectorAll("[data-zopt]").forEach((b) => {
      b.onclick = () => {
        if (item.answered) return;
        const idx = Number(b.dataset.zopt);
        item.choice = idx;
        item.answered = true;
        item.isCorrect = idx === item.correctIdx;
        onZapAnswered(item);
      };
    });

    const area = document.getElementById("zapOpenArea");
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
          evalOpenNow(item);
        }
      };
    }

    document.getElementById("btnEvalZapOpen")?.addEventListener("click", () => evalOpenNow(item));
    document.getElementById("btnNextZapQ")?.addEventListener("click", () => {
      if (qz.index < total - 1) {
        qz.index += 1;
        render();
      } else {
        finishZapQuiz();
      }
    });
  }

  function evalOpenNow(item) {
    const area = document.getElementById("zapOpenArea");
    if (area) item.userText = area.value;
    const res = H.evaluateOpenQuestion(item, item.userText);
    item.evalRes = res;
    item.answered = true;
    item.isCorrect = res.correct;
    onZapAnswered(item);
  }

  function onZapAnswered(item) {
    const qz = STATE.quiz;
    if (item.isCorrect) {
      qz.combo += 1;
      H.playSound("ok");
      qz.xpEarned += H.awardXp(item.modeStyle === "open" ? 20 : 14, "ZAP úloha");
    } else {
      qz.combo = 0;
      H.playSound("bad");
    }
    H.recordQuestionAttempt("zap", item.id, item.isCorrect, 0, qz.combo);
    render();
  }

  function finishZapQuiz() {
    stopTimer();
    const qz = STATE.quiz;
    const total = qz.items.length;
    const correct = qz.items.filter((x) => x.answered && x.isCorrect).length;
    const pct = total ? Math.round((correct / total) * 100) : 0;
    const u = H.getActiveUser();
    u.zap.history.unshift({
      date: new Date().toLocaleString("sk-SK"),
      title: qz.title,
      correct,
      total,
      pct,
    });
    u.zap.history = u.zap.history.slice(0, 40);
    H.saveStore();
    qz.summary = { correct, total, pct };
    STATE.view = "quiz_result";
    render();
  }

  function renderQuizResult(root) {
    const qz = STATE.quiz;
    const { correct, total, pct } = qz.summary;
    const grade = H.getTukeGrade(pct);
    root.innerHTML = `
      <div class="study-shell">
        <div class="q-card" style="text-align:center;padding:34px">
          <span class="mode-tag">Výsledok ZAP</span>
          <h2 style="font-size:26px;margin:10px 0">Úspešnosť: <span style="color:${grade.color}">${pct} % (${grade.grade})</span></h2>
          <p style="margin-bottom:20px">Správne <strong>${correct} z ${total}</strong> • Získané: <strong style="color:var(--primary)">+${qz.xpEarned} XP</strong></p>
          <button class="btn btn-primary" id="zapResHome">🏠 Späť na prehľad ZAP</button>
        </div>
      </div>
    `;
    document.getElementById("zapResHome").onclick = () => {
      STATE.quiz = null;
      STATE.view = "home";
      render();
    };
  }

  /* -------------------- ZAP FLASHCARDS -------------------- */
  function initFc() {
    const pool = DATA.questions.filter((q) => STATE.fcCat === "all" || q.c === STATE.fcCat);
    STATE.fcDeck = shuffle(pool);
    STATE.fcIndex = 0;
    STATE.fcFlipped = false;
  }

  function renderFlashcards(root) {
    if (!STATE.fcDeck.length) initFc();
    const card = STATE.fcDeck[STATE.fcIndex];
    const ansFmt = card.kind === "code_full" ? "```c\n" + card.a_text + "\n```" : "`" + card.a_text + "`";

    root.innerHTML = `
      <div class="study-shell">
        <div class="toolbar-card">
          <div class="controls-wrap">
            <span style="font-weight:800">🃏 ZAP Flashcards</span>
            <select class="inp-select" id="zFcCat">
              <option value="all" ${STATE.fcCat === "all" ? "selected" : ""}>Všetky okruhy ZAP</option>
              ${DATA.categories
                .map(
                  (c) =>
                    `<option value="${H.escapeHtml(c.id)}" ${STATE.fcCat === c.id ? "selected" : ""}>${H.escapeHtml(
                      c.title
                    )}</option>`
                )
                .join("")}
            </select>
          </div>
          <span class="muted-sm" style="font-weight:800">Kartička ${STATE.fcIndex + 1} / ${STATE.fcDeck.length}</span>
        </div>

        <div class="flashcard-scene" id="zFcScene">
          <div class="flashcard-inner ${STATE.fcFlipped ? "is-flipped" : ""}" id="zFcInner">
            <div class="flashcard-face flashcard-front">
              <span class="rank-badge" style="width:fit-content">${H.escapeHtml(card.c)}</span>
              <div class="fc-center-text">${H.renderRichText(card.q)}</div>
              <div class="muted-sm" style="text-align:center">Klikni pre zobrazenie riešenia v C ↻</div>
            </div>
            <div class="flashcard-face flashcard-back">
              <div style="font-size:12px;font-weight:800;color:var(--primary)">VZOROVÉ RIEŠENIE</div>
              <div style="margin:auto 0;padding:8px 0">
                <div style="margin-bottom:10px">${H.renderRichText(ansFmt)}</div>
                <div class="muted-sm" style="font-size:13.8px">${H.renderRichText(card.e)}</div>
              </div>
              <div class="muted-sm" style="text-align:center">Ohodnoť nižšie</div>
            </div>
          </div>
        </div>

        <div class="fc-rate-grid">
          <button class="btn btn-danger" id="zFcBad">❌ Nevedel som (+3 XP)</button>
          <button class="btn btn-secondary" id="zFcMid">🤔 Váhal som (+8 XP)</button>
          <button class="btn btn-success" id="zFcGood">✅ Vedel som (+14 XP)</button>
        </div>
      </div>
    `;

    document.getElementById("zFcCat").onchange = (e) => {
      STATE.fcCat = e.target.value;
      initFc();
      render();
    };
    document.getElementById("zFcScene").onclick = () => {
      STATE.fcFlipped = !STATE.fcFlipped;
      document.getElementById("zFcInner")?.classList.toggle("is-flipped", STATE.fcFlipped);
    };
    const nextCard = (ok) => {
      H.progressQuest("q_flash", 1, false);
      if (ok === true) {
        H.playSound("ok");
        H.recordQuestionAttempt("zap", card.id, true, 0, 0);
        H.awardXp(14, "ZAP Flashcard");
      } else if (ok === false) {
        H.playSound("bad");
        H.recordQuestionAttempt("zap", card.id, false, 0, 0);
        H.awardXp(3, "");
      } else {
        H.awardXp(8, "");
      }
      STATE.fcIndex = (STATE.fcIndex + 1) % STATE.fcDeck.length;
      STATE.fcFlipped = false;
      render();
    };
    document.getElementById("zFcBad").onclick = () => nextCard(false);
    document.getElementById("zFcMid").onclick = () => nextCard(null);
    document.getElementById("zFcGood").onclick = () => nextCard(true);
  }

  /* -------------------- ZAP INFINITE RUN -------------------- */
  function nextZapInfItem(lastId) {
    const pool = DATA.questions.filter((q) => q.id !== lastId);
    return prepareItem(pool[Math.floor(Math.random() * pool.length)], "mcq");
  }

  function renderInfinite(root) {
    const u = H.getActiveUser();
    if (!STATE.infRun) {
      root.innerHTML = `
        <div class="study-shell">
          <div class="q-card" style="text-align:center;padding:36px">
            <div style="font-size:44px">♾️</div>
            <h2 style="margin:8px 0">ZAP Infinite Run (Survival 3 ❤️)</h2>
            <p class="muted-sm" style="margin-bottom:20px">Rýchly nekonečný A/B/C beh cez príkazy Karela a jazyka C. Tvoj rekord: <strong>${
              u.zap.bestInfinite || 0
            }</strong>.</p>
            <button class="btn btn-primary" id="btnZapInfGo">🚀 Štart ZAP Infinite Run</button>
          </div>
        </div>
      `;
      document.getElementById("btnZapInfGo").onclick = () => {
        STATE.infRun = { lives: 3, score: 0, combo: 0, xp: 0, over: false, current: nextZapInfItem(null) };
        render();
      };
      return;
    }

    const run = STATE.infRun;
    if (run.over) {
      root.innerHTML = `
        <div class="study-shell">
          <div class="q-card" style="text-align:center;padding:36px">
            <h2>Koniec behu! Skóre: <span style="color:var(--primary)">${run.score}</span></h2>
            <p style="margin:10px 0 20px">Získané: <strong>+${run.xp} XP</strong> • Rekord ZAP: <strong>${
        u.zap.bestInfinite || 0
      }</strong></p>
            <button class="btn btn-primary" id="btnZapInfRetry">🔄 Hrať znova</button>
          </div>
        </div>
      `;
      document.getElementById("btnZapInfRetry").onclick = () => {
        STATE.infRun = null;
        render();
      };
      return;
    }

    const it = run.current;
    const letters = ["A", "B", "C"];
    root.innerHTML = `
      <div class="study-shell">
        <div class="hud-bar">
          <button class="btn btn-ghost btn-sm" id="btnZapInfStop">🏁 Ukončiť beh</button>
          <div class="hud-chips">
            <span class="hud-chip">${"❤️".repeat(run.lives)}${"🖤".repeat(3 - run.lives)}</span>
            <span class="hud-chip">🔥 Combo ${run.combo}</span>
            <span class="hud-chip" style="color:var(--primary)">Skóre: ${run.score}</span>
          </div>
        </div>
        <div class="q-card">
          <span class="rank-badge">${H.escapeHtml(it.c)}</span>
          <div class="q-text">${H.renderRichText(it.q)}</div>
          <div class="options-list">
            ${it.options
              .map((opt, idx) => {
                let cls = "opt-btn";
                if (it.answered) {
                  if (idx === it.correctIdx) cls += " correct";
                  else if (idx === it.choice) cls += " wrong";
                }
                const fmt = it.kind === "code_full" ? "```c\n" + opt + "\n```" : "`" + opt + "`";
                return `<button class="${cls}" data-ziopt="${idx}" ${it.answered ? "disabled" : ""}><span class="opt-letter">${
                  letters[idx]
                }</span><span style="flex:1;min-width:0">${H.renderRichText(fmt)}</span></button>`;
              })
              .join("")}
          </div>
          ${
            it.answered
              ? `<div class="explain-box ${it.isCorrect ? "ok" : "bad"}">${H.renderRichText(it.e)}</div>
                 <div style="display:flex;justify-content:flex-end;margin-top:14px">
                  <button class="btn btn-primary" id="btnZapInfNext">${run.lives <= 0 ? "Zhrnutie →" : "Ďalšia →"}</button>
                 </div>`
              : ""
          }
        </div>
      </div>
    `;

    document.getElementById("btnZapInfStop").onclick = () => {
      run.over = true;
      render();
    };
    root.querySelectorAll("[data-ziopt]").forEach((b) => {
      b.onclick = () => {
        if (it.answered) return;
        const idx = Number(b.dataset.ziopt);
        it.choice = idx;
        it.answered = true;
        it.isCorrect = idx === it.correctIdx;
        if (it.isCorrect) {
          run.score += 1;
          run.combo += 1;
          H.playSound("ok");
          run.xp += H.awardXp(15, "");
          if (run.score > (u.zap.bestInfinite || 0)) {
            u.zap.bestInfinite = run.score;
            H.saveStore();
          }
        } else {
          run.combo = 0;
          run.lives -= 1;
          H.playSound("bad");
        }
        H.recordQuestionAttempt("zap", it.id, it.isCorrect, 0, run.combo);
        render();
      };
    });
    document.getElementById("btnZapInfNext")?.addEventListener("click", () => {
      if (run.lives <= 0) run.over = true;
      else run.current = nextZapInfItem(it.id);
      render();
    });
  }

  /* -------------------- ZAP PROGRESS -------------------- */
  function renderProgress(root) {
    const u = H.getActiveUser();
    const weakQs = DATA.questions.filter((q) => {
      const r = u.zap.items[q.id];
      return r && (!r.lastOk || r.fail > r.ok);
    });

    root.innerHTML = `
      <h2 style="font-size:21px;margin-bottom:14px">📊 ZAP Progress používateľa: ${u.avatar} ${H.escapeHtml(u.name)}</h2>
      <div class="q-card" style="padding:20px 22px;margin-bottom:18px">
        <h3 style="font-size:16px;margin-bottom:10px">Prehľad okruhov ZAP</h3>
        ${DATA.categories
          .map((cat) => {
            const st = getZapCatStats(u, cat.id);
            return `
              <div class="row-item">
                <div>
                  <div style="font-weight:700">${cat.icon} ${H.escapeHtml(cat.title)}</div>
                  <div class="muted-sm">Zvládnuté ${st.mastered} / ${st.total}</div>
                </div>
                <span class="strength-pill ${st.status.cls}">${st.status.label}</span>
              </div>
            `;
          })
          .join("")}
      </div>

      <div class="q-card" style="padding:20px 22px">
        <h3 style="font-size:16px;margin-bottom:10px">🔴 Problémové úlohy v ZAP (${weakQs.length})</h3>
        ${
          weakQs.length === 0
            ? `<p class="muted-sm">Žiadne neopravené chyby v ZAP!</p>`
            : weakQs
                .slice(0, 15)
                .map(
                  (q) => `
                <div class="row-item" style="flex-direction:column;align-items:flex-start;gap:4px">
                  <div style="font-weight:700">${H.renderRichText(q.q)}</div>
                  <div class="muted-sm">Riešenie: <code>${H.escapeHtml(q.a_text)}</code></div>
                </div>
              `
                )
                .join("")
        }
      </div>
    `;
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("zapBrandHome").onclick = () => {
      stopTimer();
      STATE.view = "home";
      render();
    };
    document.querySelectorAll("#zapNav .nav-pill").forEach((b) => {
      b.onclick = () => {
        stopTimer();
        STATE.view = b.dataset.view;
        render();
      };
    });
    document.getElementById("userProfileBtn").onclick = () => H.openProfileModal(render);
    document.getElementById("themeToggleBtn").onclick = () => {
      H.toggleColorMode();
      syncTopbar();
    };
    render();
  });
})();
