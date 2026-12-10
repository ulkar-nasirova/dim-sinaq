/* =========================================================================
   DİM İngilis dili sınaqları — əsas app
   ========================================================================= */
(function () {
  "use strict";
  const CFG = window.APP_CONFIG || {};
  const TESTS = window.TESTS || [];
  const $app = document.getElementById("app");

  const SECTION_LABEL = { listening: "Dinləmə", grammar: "Qrammatika və leksika", reading: "Oxu", writing: "Yazı (esse)" };
  const LETTERS = ["A", "B", "C", "D", "E"];

  // ---------- Köməkçilər ----------
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = s => esc(s).replace(/__(.+?)__/g, "<u>$1</u>").replace(/\n/g, "<br>");
  const r1 = x => Math.round(x * 10) / 10;
  const fmtNum = x => String(r1(x)).replace(".", ",");
  const fmtDate = t => { const d = new Date(t); const p = n => String(n).padStart(2, "0");
    return p(d.getDate()) + "." + p(d.getMonth() + 1) + "." + d.getFullYear() + " " + p(d.getHours()) + ":" + p(d.getMinutes()); };
  const store = {
    get(k, def) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* yaddaş dolu/bağlı */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { } }
  };
  const K_STUDENT = "dim.student", K_ATTEMPTS = "dim.attempts", kDraft = id => "dim.draft." + id;
  const getStudent = () => store.get(K_STUDENT, null);
  const getAttempts = () => store.get(K_ATTEMPTS, []);
  const findTest = id => TESTS.find(t => t.id === id);
  const allQuestions = test => test.sections.flatMap(s => s.questions.map(q => Object.assign({ _section: s.kind }, q)));
  const studentLine = s => s.name + " " + s.surname;
  const classLine = s => s.grade + (s.letter || "");

  let timerId = null;
  let unsentId = null;   // göndərilməmiş nəticə açıqdırsa — ana səhifəyə keçid bağlıdır
  function clearTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }
  function stopSpeech() { try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { } }

  function modal(html, buttons) {
    return new Promise(resolve => {
      const wrap = document.createElement("div");
      wrap.className = "modal-wrap";
      wrap.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><div class="modal-body">${html}</div>
        <div class="modal-actions">${buttons.map((b, i) => `<button class="btn ${b.primary ? "primary" : ""}" data-i="${i}">${esc(b.label)}</button>`).join("")}</div></div>`;
      wrap.addEventListener("click", e => { const b = e.target.closest("button[data-i]"); if (b) { wrap.remove(); resolve(buttons[+b.dataset.i].value); } });
      document.body.appendChild(wrap);
    });
  }

  function header(sub) {
    const s = getStudent();
    return `<header class="topbar"><div class="brand" data-go="home">${esc(CFG.appName || "DİM sınaqları")}</div>
      ${s ? `<div class="who">${esc(studentLine(s))} · ${esc(classLine(s))}</div>` : ""}</header>${sub || ""}`;
  }

  // =====================================================================
  // 1. QEYDİYYAT
  // =====================================================================
  function viewRegister(editing) {
    clearTimer(); stopSpeech();
    const s = getStudent() || {};
    const grades = CFG.grades || [9];
    const letters = CFG.classLetters || ["A", "B", "C", "D"];
    $app.innerHTML = header() + `
      <main class="wrap narrow">
        <section class="card">
          <h1>${editing ? "Məlumatlarını dəyiş" : "Qeydiyyat"}</h1>
          <p class="muted">Nəticən müəllimə bu məlumatlarla göndəriləcək. Düzgün doldur.</p>
          <form id="reg" novalidate>
            <div class="grid2">
              <label>Ad *<input name="name" required autocomplete="given-name" value="${esc(s.name)}"></label>
              <label>Soyad *<input name="surname" required autocomplete="family-name" value="${esc(s.surname)}"></label>
            </div>
            <label>Ata adı<input name="father" value="${esc(s.father)}"></label>
            <div class="grid3">
              <label>Sinif *<select name="grade" required>${grades.map(g => `<option ${+s.grade === g ? "selected" : ""}>${g}</option>`).join("")}</select></label>
              <label>Hərf *<select name="letter" required><option value="">—</option>${letters.map(l => `<option ${s.letter === l ? "selected" : ""}>${l}</option>`).join("")}</select></label>
              <label>Jurnal №<input name="journal" inputmode="numeric" value="${esc(s.journal)}"></label>
            </div>
            <label>Məktəb *<input name="school" required placeholder="məs.: 23 nömrəli tam orta məktəb" value="${esc(s.school)}"></label>
            <label>Telefon (WhatsApp)<input name="phone" type="tel" inputmode="tel" placeholder="+994 50 123 45 67" value="${esc(s.phone)}"></label>
            <p class="err" id="regErr" hidden></p>
            <button class="btn primary wide" type="submit">${editing ? "Yadda saxla" : "Qeydiyyatdan keç"}</button>
            ${editing ? `<button class="btn wide ghost" type="button" data-go="home">Ləğv et</button>` : ""}
          </form>
        </section>
      </main>`;
    document.getElementById("reg").addEventListener("submit", e => {
      e.preventDefault();
      const f = new FormData(e.target);
      const d = Object.fromEntries([...f.entries()].map(([k, v]) => [k, String(v).trim()]));
      const missing = [];
      if (!d.name) missing.push("ad"); if (!d.surname) missing.push("soyad");
      if (!d.letter) missing.push("sinif hərfi"); if (!d.school) missing.push("məktəb");
      const err = document.getElementById("regErr");
      if (missing.length) { err.textContent = "Doldur: " + missing.join(", ") + "."; err.hidden = false; return; }
      d.name = d.name.charAt(0).toUpperCase() + d.name.slice(1);
      d.surname = d.surname.charAt(0).toUpperCase() + d.surname.slice(1);
      d.grade = +d.grade;
      d.registeredAt = s.registeredAt || Date.now();
      store.set(K_STUDENT, d);
      viewHome();
    });
  }

  // =====================================================================
  // 2. ANA SƏHİFƏ — sınaqlar və keçmiş nəticələr
  // =====================================================================
  function viewHome() {
    clearTimer(); stopSpeech();
    const s = getStudent();
    if (!s) return viewRegister(false);
    const tests = TESTS.filter(t => t.grade === s.grade);
    const attempts = getAttempts().filter(a => a.student && a.student.surname === s.surname).sort((a, b) => b.finishedAt - a.finishedAt);
    $app.innerHTML = header() + `
      <main class="wrap">
        <section class="card profile">
          <div><div class="big">${esc(studentLine(s))}</div>
            <div class="muted">${esc(classLine(s))} sinif · ${esc(s.school)}${s.journal ? " · jurnal № " + esc(s.journal) : ""}</div></div>
          <button class="btn ghost small" data-go="edit">Məlumatları dəyiş</button>
        </section>
        <h2>Sınaqlar — ${s.grade}-${+s.grade === 11 ? "ci" : "cu"} sinif</h2>
        ${tests.length ? `<div class="tests">${tests.map(t => {
          const draft = store.get(kDraft(t.id), null);
          const done = attempts.filter(a => a.testId === t.id);
          const nq = allQuestions(t).length;
          return `<article class="card test">
            <h3>${esc(t.title)}</h3>
            ${t.note ? `<p class="muted">${esc(t.note)}</p>` : ""}
            <div class="meta">${nq} tapşırıq · ${t.minutes ? t.minutes + " dəqiqə" : "vaxt məhdudiyyəti yoxdur"}${done.length ? ` · ən yaxşı nəticə: <b>${fmtNum(Math.max(...done.map(a => a.score100)))}</b>` : ""}</div>
            <button class="btn primary" data-start="${esc(t.id)}">${draft ? "Davam et" : done.length ? "Yenidən et" : "Başla"}</button>
          </article>`; }).join("")}</div>` : `<p class="card muted">Bu sinif üçün hələ sınaq yoxdur.</p>`}
        ${attempts.length ? `<h2>Nəticələrim</h2><div class="card list">${attempts.map(a => `
          <button class="row" data-attempt="${esc(a.id)}"><span>${esc(a.testTitle)}<small>${fmtDate(a.finishedAt)}</small></span><b>${fmtNum(a.score100)}</b></button>`).join("")}</div>` : ""}
      </main>`;
  }

  // =====================================================================
  // 3. SINAQ
  // =====================================================================
  function viewIntro(test) {
    clearTimer();
    const draft = store.get(kDraft(test.id), null);
    if (draft) return viewTest(test, draft);
    $app.innerHTML = header() + `
      <main class="wrap narrow"><section class="card">
        <h1>${esc(test.title)}</h1>
        <ul class="rules">
          <li>${allQuestions(test).length} tapşırıq: dinləmə, qrammatika və leksika, oxu, şəkillər üzrə hekayə.</li>
          ${test.minutes ? `<li>Vaxt: <b>${test.minutes} dəqiqə</b>. Vaxt bitəndə sınaq avtomatik təhvil verilir.</li>` : ""}
          <li>Dinləmə mətnini <b>${(test.sections.find(s => s.kind === "listening") || {}).maxPlays || 2} dəfə</b> dinləyə bilərsən. Qulaqlıq taxmaq məsləhətdir.</li>
          <li>Cavabların avtomatik yadda saxlanılır — səhifə bağlansa, qaldığın yerdən davam edə bilərsən.</li>
          <li>Esse hissəsində mətn yapışdırmaq (copy-paste) olmur — özün yaz.</li>
          <li>Sonda nəticə və bütün səhvlər göstəriləcək, onu WhatsApp ilə müəlliminə göndərəcəksən.</li>
        </ul>
        <button class="btn primary wide" id="go">Sınağa başla</button>
        <button class="btn ghost wide" data-go="home">Geri</button>
      </section></main>`;
    document.getElementById("go").onclick = () => {
      const d = { startedAt: Date.now(), answers: {}, plays: 0 };
      store.set(kDraft(test.id), d);
      viewTest(test, d);
    };
  }

  function stimulus(q) {
    return (q.text ? `<div class="stim">${fmt(q.text)}</div>` : "") +
      (q.items ? `<ul class="items ${q.type === "coded" ? "num" : ""}">${q.items.map(it => `<li>${fmt(it)}</li>`).join("")}</ul>` : "");
  }
  function renderQuestion(q, a) {
    const n = q.n;
    if (q.type === "mcq") return `<div class="q" id="q${n}"><div class="qh"><span class="qn">${n}</span>${fmt(q.q)}</div>
      ${stimulus(q)}<div class="opts">${q.options.map((o, i) => `<label class="opt"><input type="radio" name="q${n}" value="${LETTERS[i]}" ${a === LETTERS[i] ? "checked" : ""}><span class="L">${LETTERS[i]}</span><span>${esc(o)}</span></label>`).join("")}</div></div>`;
    if (q.type === "tf") return `<div class="q" id="q${n}"><div class="qh"><span class="qn">${n}</span>${esc(q.q)}</div>
      <div class="tf">${q.statements.map((st, i) => `<div class="tfrow"><span>${i + 1}. ${esc(st)}</span><span class="tfbtns">
        ${["T", "F"].map(v => `<label class="pill"><input type="radio" name="q${n}_${i}" value="${v}" ${(a || [])[i] === v ? "checked" : ""}><span>${v === "T" ? "True" : "False"}</span></label>`).join("")}</span></div>`).join("")}</div></div>`;
    if (q.type === "coded") return `<div class="q" id="q${n}"><div class="qh"><span class="qn">${n}</span>${fmt(q.q)}</div>
      ${stimulus(q)}
      <label class="coded">Cavab (rəqəmlərlə, məs.: 1,3): <input name="q${n}" inputmode="numeric" autocomplete="off" value="${esc(a || "")}"></label></div>`;
    if (q.type === "essay") return `<div class="q" id="q${n}"><div class="qh"><span class="qn">${n}</span>${esc(q.q)}</div>
      <div class="pics">${(q.images || []).map((src, i) => `<figure><img src="${esc(src)}" alt="Şəkil ${i + 1}" loading="lazy"><figcaption>${i + 1}</figcaption></figure>`).join("")}</div>
      <label class="wlabel" for="essay${n}">Hekayəni bura yaz (ingilis dilində, ən azı ${q.minWords || 35} söz):</label>
      <textarea id="essay${n}" class="lined" name="q${n}" rows="12" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="sentences" placeholder="Write your story here…">${esc(a || "")}</textarea>
      <div class="wc" id="wc${n}"></div></div>`;
    return "";
  }

  function viewTest(test, draft) {
    clearTimer(); stopSpeech();
    const listening = test.sections.find(s => s.kind === "listening");
    $app.innerHTML = header(`<div class="testbar"><span class="tt">${esc(test.title)}</span><span id="prog"></span><span id="timer" class="timer"></span></div>`) + `
      <main class="wrap">
        <form id="tform" autocomplete="off">
        ${test.sections.map(sec => `<section class="card sec">
          <h2>${esc(sec.title)}</h2>
          ${sec.instruction ? `<p class="instr">${esc(sec.instruction)}</p>` : ""}
          ${sec.kind === "listening" ? `<div class="player">
              <button type="button" class="btn primary" id="play">▶ Dinlə</button>
              <button type="button" class="btn ghost" id="stop" hidden>■ Dayandır</button>
              <span id="plays" class="muted"></span>
              ${sec.audio ? `<audio id="aud" src="${esc(sec.audio)}" preload="auto"></audio>` : ""}
            </div><p id="ttsWarn" class="warn" hidden></p>` : ""}
          ${sec.passage ? `<div class="passage">${sec.passage.split(/\n\n+/).map(p => `<p>${esc(p)}</p>`).join("")}</div>` : ""}
          ${sec.questions.map(q => renderQuestion(q, draft.answers[q.n])).join("")}
        </section>`).join("")}
        <button type="button" class="btn primary wide big" id="submit">Sınağı bitir və yoxla</button>
        </form>
      </main>`;

    const form = document.getElementById("tform");
    const qs = allQuestions(test);
    const save = () => store.set(kDraft(test.id), draft);

    function collect() {
      qs.forEach(q => {
        if (q.type === "tf") draft.answers[q.n] = q.statements.map((_, i) => { const el = form.querySelector(`input[name="q${q.n}_${i}"]:checked`); return el ? el.value : ""; });
        else if (q.type === "mcq") { const el = form.querySelector(`input[name="q${q.n}"]:checked`); draft.answers[q.n] = el ? el.value : ""; }
        else { const el = form.querySelector(`[name="q${q.n}"]`); draft.answers[q.n] = el ? el.value : ""; }
      });
    }
    const isAnswered = q => { const a = draft.answers[q.n];
      if (q.type === "tf") return Array.isArray(a) && a.every(Boolean);
      return !!(a && String(a).trim()); };
    function progress() {
      const done = qs.filter(isAnswered).length;
      document.getElementById("prog").textContent = done + " / " + qs.length;
      qs.filter(q => q.type === "essay").forEach(q => {
        const wc = EssayChecker.words(draft.answers[q.n] || "").length, min = q.minWords || 35;
        const el = document.getElementById("wc" + q.n);
        el.textContent = wc + " söz" + (wc < min ? " · ən azı " + min + " söz yaz" : " ✓");
        el.className = "wc " + (wc >= min ? "ok" : wc >= 20 ? "mid" : "low");
      });
    }
    form.addEventListener("input", () => { collect(); save(); progress(); });
    form.addEventListener("change", () => { collect(); save(); progress(); });
    form.querySelectorAll("textarea").forEach(t => {
      t.addEventListener("paste", e => { e.preventDefault(); modal("<p>Esse hissəsində mətni yapışdırmaq olmaz. Hekayəni özün yaz.</p>", [{ label: "Oldu", value: 1, primary: true }]); });
      t.addEventListener("drop", e => e.preventDefault());
    });
    progress();

    // --- Dinləmə ---
    if (listening) setupListening(listening, draft, save);

    // --- Taymer ---
    if (test.minutes) {
      const end = draft.startedAt + test.minutes * 60000;
      const tick = () => {
        const left = Math.max(0, end - Date.now());
        const m = Math.floor(left / 60000), s = Math.floor(left / 1000) % 60;
        const el = document.getElementById("timer");
        if (!el) return clearTimer();
        el.textContent = "⏱ " + m + ":" + String(s).padStart(2, "0");
        el.classList.toggle("low", left < 5 * 60000);
        if (left <= 0) { clearTimer(); collect(); save(); finish(test, draft, true); }
      };
      tick(); timerId = setInterval(tick, 1000);
    }

    document.getElementById("submit").onclick = async () => {
      collect(); save();
      const empty = qs.filter(q => !isAnswered(q)).map(q => q.n);
      const ok = await modal(empty.length
        ? `<p><b>${empty.length}</b> tapşırıq cavabsızdır: ${empty.join(", ")}.</p><p>Yenə də bitirmək istəyirsən?</p>`
        : `<p>Bütün tapşırıqlara cavab vermisən. Sınağı bitirib nəticəni görmək istəyirsən?</p>`,
        [{ label: "Geri qayıt", value: false }, { label: "Bitir", value: true, primary: true }]);
      if (ok) finish(test, draft, false);
    };
  }

  function setupListening(sec, draft, save) {
    const max = sec.maxPlays || 2;
    const btn = document.getElementById("play"), stop = document.getElementById("stop"), info = document.getElementById("plays");
    const aud = document.getElementById("aud");
    const warn = document.getElementById("ttsWarn");
    const upd = () => { const left = max - (draft.plays || 0); info.textContent = left > 0 ? "Qalan dinləmə: " + left : "Dinləmə imkanı bitdi";
      btn.disabled = left <= 0; };
    upd();
    const tts = "speechSynthesis" in window;
    if (!aud && !tts) {
      warn.hidden = false;
      warn.innerHTML = "Bu cihaz mətni səsləndirə bilmir. Başqa brauzerdə (Chrome) aç və ya müəllimə xəbər ver.";
    }
    let playing = false;
    const done = () => { playing = false; btn.hidden = false; stop.hidden = true; upd(); };
    btn.onclick = () => {
      if (playing || (draft.plays || 0) >= max) return;
      draft.plays = (draft.plays || 0) + 1; save();
      playing = true; btn.hidden = true; stop.hidden = false; upd();
      if (aud) { aud.currentTime = 0; aud.onended = done; aud.play().catch(done); return; }
      if (!tts) return done();
      speechSynthesis.cancel();
      const voices = speechSynthesis.getVoices();
      const voice = voices.find(v => /en[-_]GB/i.test(v.lang)) || voices.find(v => /^en/i.test(v.lang));
      // Uzun mətn bəzi telefonlarda kəsilir — cümlə-cümlə oxuyuruq
      const parts = sec.transcript.match(/[^.!?]+[.!?]+["']?|\S[^.!?]*$/g) || [sec.transcript];
      parts.forEach((p, i) => {
        const u = new SpeechSynthesisUtterance(p.trim());
        u.lang = voice ? voice.lang : "en-GB"; if (voice) u.voice = voice; u.rate = 0.88;
        if (i === parts.length - 1) { u.onend = done; u.onerror = done; }
        speechSynthesis.speak(u);
      });
    };
    stop.onclick = () => { if (aud) aud.pause(); stopSpeech(); done(); };
  }

  // =====================================================================
  // 4. QİYMƏTLƏNDİRMƏ
  // =====================================================================
  function normCoded(s, ordered) {
    const toks = String(s || "").match(/[0-9]+|[A-Za-z]/g) || [];
    const t = toks.map(x => x.toUpperCase());
    if (!ordered) t.sort((a, b) => (+a || a.charCodeAt(0)) - (+b || b.charCodeAt(0)));
    return t.join(",");
  }
  function grade(q, a) {
    if (q.type === "mcq") {
      const ok = a === q.answer;
      const opt = L => L ? L + ") " + (q.options[LETTERS.indexOf(L)] || "") : "—";
      return { score: ok ? 1 : 0, max: 1, status: !a ? "empty" : ok ? "ok" : "wrong", given: opt(a), right: opt(q.answer) };
    }
    if (q.type === "tf") {
      const arr = Array.isArray(a) ? a : [];
      const marks = q.answer.map((v, i) => arr[i] === v);
      const n = marks.filter(Boolean).length;
      const score = n === 4 ? 1 : n === 3 ? 0.5 : 0;
      return { score, max: 1, status: !arr.some(Boolean) ? "empty" : score === 1 ? "ok" : score > 0 ? "partial" : "wrong",
        given: arr.map(v => v || "—").join(" "), right: q.answer.join(" "), marks, correctCount: n };
    }
    if (q.type === "coded") {
      const ok = a && normCoded(a, q.ordered) === normCoded(q.answer, q.ordered);
      return { score: ok ? 1 : 0, max: 1, status: !a || !String(a).trim() ? "empty" : ok ? "ok" : "wrong", given: (a || "—").trim() || "—", right: q.answer };
    }
    return { score: 0, max: 0, status: "empty" };
  }

  // Əvvəl süni intellekt; alınmasa — qaydalar + LanguageTool
  async function checkEssay(text, q, grade, surname) {
    let r = null;
    if (window.AIChecker && text.trim()) r = await AIChecker.check(text, q, grade, CFG);
    if (r) return r;
    r = await EssayChecker.check(text, { keywords: q.keywords, studentSurname: surname, languageToolUrl: CFG.languageToolUrl });
    r.mode = "rules";
    return r;
  }

  async function finish(test, draft, auto) {
    clearTimer(); stopSpeech();
    const s = getStudent();
    const qs = allQuestions(test);
    const overlay = document.createElement("div");
    overlay.className = "modal-wrap";
    overlay.innerHTML = `<div class="modal"><div class="spinner"></div><p>${auto ? "Vaxt bitdi. " : ""}Cavablar yoxlanılır…<br><small class="muted">Esse süni intellektlə yoxlanılır, bu 20–60 saniyə çəkə bilər. Səhifəni bağlama.</small></p></div>`;
    document.body.appendChild(overlay);

    const results = qs.filter(q => q.type !== "essay").map(q => Object.assign({ n: q.n, type: q.type, section: q._section }, grade(q, draft.answers[q.n])));
    const essayQ = qs.find(q => q.type === "essay");
    let essay = null, essayText = "";
    if (essayQ) {
      essayText = (draft.answers[essayQ.n] || "").trim();
      essay = await checkEssay(essayText, essayQ, test.grade, s.surname);
    }
    const attempt = buildAttempt(test, s, draft, results, essayQ, essay, essayText, auto);
    const list = getAttempts(); list.push(attempt); store.set(K_ATTEMPTS, list);
    store.del(kDraft(test.id));
    overlay.remove();
    viewResult(attempt.id);
  }

  function buildAttempt(test, s, draft, results, essayQ, essay, essayText, auto) {
    const raw = results.reduce((t, r) => t + r.score, 0) + (essay ? essay.total : 0);
    const maxRaw = results.reduce((t, r) => t + r.max, 0) + (essay ? 5 : 0);
    const bySection = {};
    results.forEach(r => { const b = bySection[r.section] = bySection[r.section] || { score: 0, max: 0 }; b.score += r.score; b.max += r.max; });
    if (essay) bySection.writing = { score: essay.total, max: 5 };
    return {
      id: "a" + Date.now().toString(36), testId: test.id, testTitle: test.title, grade: test.grade,
      student: { name: s.name, surname: s.surname, father: s.father, grade: s.grade, letter: s.letter, school: s.school, journal: s.journal },
      startedAt: draft.startedAt, finishedAt: Date.now(), auto: !!auto,
      results, essayN: essayQ ? essayQ.n : null, essay, essayText,
      raw: r1(raw), maxRaw, score100: maxRaw ? r1(raw * 100 / maxRaw) : 0, bySection, sent: false
    };
  }

  // =====================================================================
  // 5. NƏTİCƏ
  // =====================================================================
  const ICON = { ok: "✓", wrong: "✗", partial: "½", empty: "—" };
  const STATUS = { ok: "Doğru", wrong: "Səhv", partial: "Qismən", empty: "Cavabsız" };

  function highlight(text, errors, hints) {
    const marks = [...errors.map((e, i) => Object.assign({ cls: "e", num: i + 1 }, e)), ...hints.map(h => Object.assign({ cls: "h" }, h))]
      .sort((a, b) => a.offset - b.offset);
    let out = "", pos = 0;
    for (const m of marks) {
      if (m.offset < pos) continue;
      out += esc(text.slice(pos, m.offset));
      out += `<mark class="${m.cls}" title="${esc(m.type + (m.suggestions[0] ? " → " + m.suggestions[0] : ""))}">${esc(text.substr(m.offset, m.length) || " ")}${m.num ? `<sup>${m.num}</sup>` : ""}</mark>`;
      pos = m.offset + m.length;
    }
    return (out + esc(text.slice(pos))).replace(/\n/g, "<br>");
  }

  function viewResult(id) {
    clearTimer(); stopSpeech();
    const a = getAttempts().find(x => x.id === id);
    if (!a) return viewHome();
    const test = findTest(a.testId);
    const qmap = {}; if (test) allQuestions(test).forEach(q => qmap[q.n] = q);
    const wrong = a.results.filter(r => r.status !== "ok");
    const e = a.essay;
    const sections = ["listening", "reading", "grammar", "writing"].filter(k => a.bySection[k]);
    const listening = test && test.sections.find(s => s.kind === "listening");

    $app.innerHTML = header() + `
      <main class="wrap result">
        <section class="card score">
          <div class="scorebox"><div class="num">${fmtNum(a.score100)}</div><div class="of">/ 100</div></div>
          <div class="sinfo">
            <div class="big">${esc(a.student.name + " " + a.student.surname)}</div>
            <div class="muted">${esc(a.student.grade + (a.student.letter || ""))} sinif · ${esc(a.student.school)}${a.student.journal ? " · jurnal № " + esc(a.student.journal) : ""}</div>
            <div class="muted">${esc(a.testTitle)} · ${fmtDate(a.finishedAt)}${a.auto ? " · vaxt bitdiyi üçün avtomatik təhvil verilib" : ""}</div>
            <div class="muted">Xam bal: ${fmtNum(a.raw)} / ${a.maxRaw} · Səhv/cavabsız tapşırıq: ${wrong.length}${e ? " · Esse: " + fmtNum(e.total) + "/5" : ""}</div>
          </div>
        </section>

        <section class="card"><h2>Bölmələr üzrə</h2>
          <table class="tbl"><thead><tr><th>Bölmə</th><th>Bal</th></tr></thead><tbody>
          ${sections.map(k => `<tr><td>${SECTION_LABEL[k]}</td><td><b>${fmtNum(a.bySection[k].score)}</b> / ${a.bySection[k].max}</td></tr>`).join("")}
          </tbody></table>
          <p class="muted small">Nisbi bal = xam bal × 100 / ${a.maxRaw} (DİM-in 9-cu sinif qaydası). Qapalı və kodlaşdırılan tapşırıq 1 bal, doğru/yanlış tapşırığı 4 doğruya 1, 3 doğruya 0,5 bal, esse 5 bal.</p>
        </section>

        <section class="card"><h2>Bütün tapşırıqlar</h2>
          <div class="tally">${(() => { const c = st => a.results.filter(r => r.status === st).length;
            return `<span class="t ok">✓ Doğru: <b>${c("ok")}</b></span>${c("partial") ? `<span class="t partial">½ Qismən: <b>${c("partial")}</b></span>` : ""}<span class="t wrong">✗ Səhv: <b>${c("wrong")}</b></span><span class="t empty">— Cavabsız: <b>${c("empty")}</b></span>`; })()}</div>
          ${a.results.map(r => resultRow(r, qmap[r.n])).join("")}
          ${listening ? `<details><summary>Dinləmə mətni</summary><p class="passage">${esc(listening.transcript)}</p></details>` : ""}
        </section>

        ${e ? essayBlock(a, e) : ""}

        <section class="actions noprint">
          <a class="btn wa wide big" id="wa" target="_blank" rel="noopener" href="${esc(whatsappUrl(a, qmap))}">WhatsApp ilə müəllimə göndər</a>
          <button class="btn wide" id="print">Çap et / PDF kimi saxla</button>
          <p class="sendhint" id="sendHint" ${a.sent === false ? "" : "hidden"}>Ana səhifəyə keçmək üçün əvvəlcə nəticəni WhatsApp ilə müəllimə göndər.</p>
          <button class="btn ghost wide" id="homeBtn" data-go="home" ${a.sent === false ? "disabled" : ""}>Ana səhifə</button>
        </section>
      </main>`;

    unsentId = a.sent === false ? a.id : null;
    document.getElementById("wa").addEventListener("click", () => {
      const list = getAttempts(); const i = list.findIndex(x => x.id === a.id);
      if (i >= 0) { list[i].sent = true; list[i].sentAt = Date.now(); store.set(K_ATTEMPTS, list); }
      a.sent = true; unsentId = null;
      const hb = document.getElementById("homeBtn"); if (hb) hb.disabled = false;
      const h = document.getElementById("sendHint"); if (h) h.hidden = true;
    });
    document.getElementById("print").onclick = () => window.print();
    const rc = document.getElementById("recheck");
    if (rc) rc.onclick = async () => {
      rc.disabled = true; rc.textContent = "Yoxlanılır…";
      const q = qmap[a.essayN] || {};
      const ne = await checkEssay(a.essayText, q, a.grade, a.student.surname);
      const list = getAttempts(); const i = list.findIndex(x => x.id === a.id);
      const upd = Object.assign({}, a, { essay: ne });
      upd.bySection = Object.assign({}, a.bySection, { writing: { score: ne.total, max: 5 } });
      upd.raw = r1(a.raw - e.total + ne.total); upd.score100 = r1(upd.raw * 100 / a.maxRaw);
      list[i] = upd; store.set(K_ATTEMPTS, list); viewResult(a.id);
    };
  }

  function resultRow(r, q) {
    q = q || {};
    let body = "";
    if (r.type === "tf" && q.statements) {
      body = `<ul class="tfres">${q.statements.map((st, i) => `<li class="${r.marks[i] ? "ok" : "bad"}">${r.marks[i] ? "✓" : "✗"} ${esc(st)} — sənin cavabın: <b>${esc(r.given.split(" ")[i] || "—")}</b>, doğru: <b>${esc(q.answer[i])}</b></li>`).join("")}</ul>`;
    } else {
      body = `<div class="ans"><span>Sənin cavabın: <b class="${r.status === "ok" ? "okc" : "badc"}">${esc(r.given)}</b></span>${r.status !== "ok" ? `<span>Doğru cavab: <b class="okc">${esc(r.right)}</b></span>` : ""}</div>`;
    }
    return `<div class="rrow ${r.status}"><div class="rh"><span class="ic">${ICON[r.status]}</span><b>${r.n}.</b> <span>${fmt(q.q || "")}${q.text && q.text.length < 170 ? `<br><i>${fmt(q.text)}</i>` : ""}</span><span class="tag">${STATUS[r.status]} · ${fmtNum(r.score)}/${r.max}</span></div>
      ${body}${q.explain && r.status !== "ok" ? `<div class="explain">İzah: ${esc(q.explain)}</div>` : ""}</div>`;
  }

  function boldLinkers(text) {
    const list = (EssayChecker.LINKERS || []).slice().sort((x, y) => y.length - x.length);
    let html = esc(text);
    if (!list.length) return html;
    const re = new RegExp("(^|[^A-Za-z])(" + list.map(l => l.replace(/[.*+?^${}()|[\]\\']/g, "\\$&")).join("|") + ")(?=[^A-Za-z]|$)", "gi");
    return html.replace(re, (m, pre, w) => pre + "<b>" + w + "</b>");
  }

  function correctedText(text, errors) {
    const placed = errors.map((x, i) => Object.assign({ num: i + 1 }, x)).filter(x => x.offset >= 0).sort((p, q) => p.offset - q.offset);
    let out = "", pos = 0;
    for (const x of placed) {
      if (x.offset < pos) continue;
      out += esc(text.slice(pos, x.offset));
      out += `<span class="fix"><del>${esc(x.text)}</del>${x.suggestions[0] ? ` <ins>${esc(x.suggestions[0])}<sup>${x.num}</sup></ins>` : `<sup>${x.num}</sup>`}</span>`;
      pos = x.offset + x.length;
    }
    return (out + esc(text.slice(pos))).replace(/\n/g, "<br>");
  }

  function aiEssayBlock(a, e) {
    const t = findTest(a.testId);
    const q = t && allQuestions(t).find(x => x.n === a.essayN);
    const L = ["A", "B", "C", "D"];
    return `<section class="card essay ai">
      <div class="ehead"><h2>Esse (${a.essayN}-cı tapşırıq)</h2><div class="escore">${fmtNum(e.total)} / 5</div></div>
      <p class="muted small">${e.stats.words} söz${q && q.minWords ? " · tələb: ən azı " + q.minWords + " söz" : ""}</p>
      ${e.criteria.map((c, i) => `<div class="crit">
        <div class="ch"><span>${L[i]}. ${esc(c.name)}</span><b>${fmtNum(c.score)} / ${c.max}</b></div>
        <div class="bar"><i style="width:${Math.round(c.score / c.max * 100)}%"></i></div>
        ${c.why ? `<p>${esc(c.why)}</p>` : ""}</div>`).join("")}
      <div class="crit pen"><div class="ch"><span>Cərimə (leksik, qrammatik, orfoqrafik səhvlər)</span><b>${e.penalty ? "−" + fmtNum(e.penalty) : "0"}</b></div>
        <p>${e.errorCount} səhv sayıldı. Qayda: 0–2 səhv — cərimə yoxdur, 3–5 səhv — −0,5, 6 və daha çox — −1.</p></div>
      ${e.feedback ? `<div class="feedback">${esc(e.feedback)}</div>` : ""}

      <h3>Hekayə: düzəlişlər</h3>
      <div class="corrected">${a.essayText ? correctedText(a.essayText, e.errors) : `<i class="muted">Esse yazılmayıb.</i>`}</div>

      ${e.errors.length ? `<h3>Səhvlərin izahı (${e.errors.length})</h3>
        <ol class="errlist">${e.errors.map((x, i) => `<li><div class="eh"><span class="en">${i + 1}.</span> <del>${esc(x.text)}</del> → <ins>${esc(x.suggestions[0] || "")}</ins> <span class="chip">${esc(x.type)}</span>${x.counted ? "" : `<span class="chip soft">cəriməyə daxil deyil</span>`}</div>
          ${x.message ? `<div class="ex">${esc(x.message)}</div>` : ""}</li>`).join("")}</ol>` : (a.essayText ? `<p class="okmsg">Səhv tapılmadı. Əla!</p>` : "")}

      ${q && q.model ? `<h3>Nümunəvi hekayə</h3><div class="model">${boldLinkers(q.model)}</div>` : ""}
    </section>`;
  }

  function essayBlock(a, e) {
    if (!(a.essayText || "").trim()) {
      const t = findTest(a.testId);
      const q = t && allQuestions(t).find(x => x.n === a.essayN);
      return `<section class="card essay"><h2>Esse (${a.essayN}-cı tapşırıq): 0 / 5</h2>
        <p>Esse yazılmayıb, ona görə 0 bal verildi.</p>
        ${q && q.model ? `<h3>Nümunəvi hekayə</h3><div class="model">${boldLinkers(q.model)}</div>` : ""}
      </section>`;
    }
    if (e.mode === "ai") return aiEssayBlock(a, e);
    const st = e.stats;
    return `<section class="card essay"><h2>Esse (${a.essayN}-cı tapşırıq): ${fmtNum(e.total)} / 5</h2>
      ${e.flags.length ? e.flags.map(f => `<p class="warn">${esc(f)}</p>`).join("") : ""}
      <table class="tbl"><thead><tr><th>Meyar</th><th>Bal</th><th>Şərh</th></tr></thead><tbody>
      ${e.criteria.map(c => `<tr><td>${esc(c.name)}</td><td class="nowrap"><b>${fmtNum(c.score)}</b> / ${c.max}</td><td>${esc(c.why)}</td></tr>`).join("")}
      <tr><td>Cərimə (səhvlərə görə)</td><td class="nowrap"><b>${e.penalty ? "−" + fmtNum(e.penalty) : "0"}</b></td><td>${e.errorCount} leksik/qrammatik/orfoqrafik səhv (0–2 səhv: cərimə yoxdur; 3–5: −0,5; 6+: −1).</td></tr>
      </tbody></table>
      <div class="stats"><span>Söz sayı: <b>${st.words}</b></span><span>Cümlə: <b>${st.sentences}</b></span><span>Mürəkkəb cümlə: <b>${st.complex}</b></span>
        <span>Bağlayıcılar: <b>${st.linkers.length ? esc(st.linkers.join(", ")) : "yoxdur"}</b></span>
        ${st.pictures ? `<span>Şəkillərə uyğunluq: <b>${st.coverage} / ${st.pictures}</b></span>` : ""}
        ${st.names.length ? `<span>Qəhrəmanlar: <b>${esc(st.names.join(", "))}</b></span>` : ""}</div>
      <h3>Sənin yazın</h3>
      <div class="essaytext">${a.essayText ? highlight(a.essayText, e.errors, e.hints.filter(h => h.type !== "Ad kimi qəbul edildi")) : `<i class="muted">Esse yazılmayıb.</i>`}</div>
      <p class="legend"><mark class="e">qırmızı</mark> — səhv (cəriməyə daxildir) · <mark class="h">sarı</mark> — tövsiyə (cəriməyə daxil deyil)</p>
      ${e.errors.length ? `<h3>Səhvlər və düzəlişlər</h3><table class="tbl errs"><thead><tr><th>№</th><th>Səhv</th><th>Düzəliş</th><th>Növ</th><th>İzah</th></tr></thead><tbody>
        ${e.errors.map((x, i) => `<tr><td>${i + 1}</td><td><s>${esc(x.text)}</s></td><td><b>${esc(x.suggestions.slice(0, 2).join(" / ") || "—")}</b></td><td>${esc(x.type)}</td><td class="small">${esc(x.message)}</td></tr>`).join("")}
        </tbody></table>` : (a.essayText ? `<p class="okmsg">Qrammatik və orfoqrafik səhv tapılmadı.</p>` : "")}
      ${e.hints.filter(h => h.type !== "Ad kimi qəbul edildi").length ? `<details><summary>Tövsiyələr (${e.hints.filter(h => h.type !== "Ad kimi qəbul edildi").length})</summary><ul>${e.hints.filter(h => h.type !== "Ad kimi qəbul edildi").map(h => `<li>«${esc(h.text)}» → ${esc(h.suggestions[0] || "")} — ${esc(h.message)}</li>`).join("")}</ul></details>` : ""}
      ${(() => { const t = findTest(a.testId); const q = t && allQuestions(t).find(x => x.n === a.essayN); return q && q.model ? `<details><summary>Nümunə hekayə</summary><p class="passage">${esc(q.model)}</p></details>` : ""; })()}
      ${a.essayText ? `<p class="warn">Süni intellektlə yoxlama bu dəfə alınmadı, esse sadə qaydalarla yoxlanıldı. İnternet bağlantısını yoxlayıb yenidən sına.</p><button class="btn noprint" id="recheck">Esseni yenidən yoxla</button>` : ""}
    </section>`;
  }

  function whatsappUrl(a, qmap) {
    const phone = String(CFG.teacherWhatsApp || "").replace(/\D/g, "");
    return "https://wa.me/" + phone + "?text=" + encodeURIComponent(whatsappText(a, qmap));
  }
  function whatsappText(a, qmap) {
    const s = a.student, e = a.essay;
    const L = [];
    L.push("*İngilis dili sınağı — nəticə*");
    L.push("Şagird: " + s.name + " " + s.surname + (s.father ? " " + s.father : ""));
    L.push("Sinif: " + s.grade + (s.letter || "") + " | Məktəb: " + s.school + (s.journal ? " | Jurnal №: " + s.journal : ""));
    L.push("Sınaq: " + a.testTitle + " | " + fmtDate(a.finishedAt) + (a.auto ? " (vaxt bitdi)" : ""));
    L.push("");
    L.push("*Nisbi bal: " + fmtNum(a.score100) + " / 100* (xam bal " + fmtNum(a.raw) + "/" + a.maxRaw + ")");
    // Bölmələr üzrə: doğru / qismən / səhv / cavabsız — nömrələri ilə
    const detail = r => {
      if (r.type === "tf") return r.n + " (D/Y " + r.correctCount + "/4 doğru — cavab: " + r.given + ", doğru: " + r.right + ")";
      if (r.status === "empty") return r.n + " (doğru: " + (r.type === "mcq" ? r.right.split(")")[0] : r.right) + ")";
      return r.n + " (cavab: " + (r.type === "mcq" ? r.given.split(")")[0] : r.given) + ", doğru: " + (r.type === "mcq" ? r.right.split(")")[0] : r.right) + ")";
    };
    ["listening", "reading", "grammar"].filter(k => a.bySection[k]).forEach(k => {
      const rs = a.results.filter(r => r.section === k);
      const ok = rs.filter(r => r.status === "ok"), part = rs.filter(r => r.status === "partial"),
        bad = rs.filter(r => r.status === "wrong"), empty = rs.filter(r => r.status === "empty");
      const nums = rs.map(r => r.n);
      L.push("");
      L.push("*" + SECTION_LABEL[k] + " (" + Math.min(...nums) + "–" + Math.max(...nums) + "): " + fmtNum(a.bySection[k].score) + "/" + a.bySection[k].max + " bal*");
      L.push(rs.length + " tapşırıq — doğru: " + ok.length + (part.length ? ", qismən: " + part.length : "") + ", səhv: " + bad.length + ", cavabsız: " + empty.length);
      L.push("Doğru: " + (ok.length ? ok.map(r => r.n).join(", ") : "—"));
      if (part.length) L.push("Qismən: " + part.map(detail).join("; "));
      L.push("Səhv: " + (bad.length ? bad.map(detail).join("; ") : "—"));
      if (empty.length) L.push("Cavabsız: " + empty.map(detail).join("; "));
    });
    if (e && !(a.essayText || "").trim()) {
      L.push("");
      L.push("*Esse: 0/5* (yazılmayıb)");
    } else if (e) {
      L.push("");
      L.push("*Esse: " + fmtNum(e.total) + "/5* (avtomatik)");
      const SHORT = ["Məzmun", "Ardıcıllıq", "Qrammatika", "Söz ehtiyatı"];
      L.push(e.criteria.map((c, i) => (SHORT[i] || c.name) + " " + fmtNum(c.score) + "/" + c.max).join(", ") + ", cərimə " + (e.penalty ? "−" + fmtNum(e.penalty) : "0") + " (" + e.errorCount + " səhv)");
      L.push("Söz sayı: " + e.stats.words + (e.mode === "ai" ? "" : " | sadə qaydalarla yoxlanılıb"));
      if (e.errors.length) {
        L.push("Səhvlər:");
        e.errors.slice(0, 20).forEach((x, i) => L.push((i + 1) + ") " + x.text + " → " + (x.suggestions[0] || "?") + " (" + x.type + ")"));
        if (e.errors.length > 20) L.push("… və daha " + (e.errors.length - 20) + " səhv");
      }
      L.push("");
      L.push("Esse mətni:");
      L.push(a.essayText || "(yazılmayıb)");
    }
    return L.join("\n");
  }

  // =====================================================================
  // Naviqasiya
  // =====================================================================
  document.addEventListener("click", async e => {
    const go = e.target.closest("[data-go]");
    if (go && unsentId && document.getElementById("homeBtn")) {
      await modal("<p>Əvvəlcə nəticəni <b>WhatsApp ilə müəllimə göndər</b>, sonra ana səhifəyə keçə bilərsən.</p>", [{ label: "Oldu", value: 1, primary: true }]);
      return;
    }
    if (go) {
      if (document.getElementById("tform") && go.dataset.go === "home") {
        const ok = await modal("<p>Sınaqdan çıxmaq istəyirsən? Cavabların yadda saxlanılıb, sonra davam edə bilərsən.</p>",
          [{ label: "Sınağa qayıt", value: false, primary: true }, { label: "Çıx", value: true }]);
        if (!ok) return;
      }
      if (go.dataset.go === "home") viewHome(); else if (go.dataset.go === "edit") viewRegister(true);
      return;
    }
    const st = e.target.closest("[data-start]"); if (st) { const t = findTest(st.dataset.start); if (t) viewIntro(t); return; }
    const at = e.target.closest("[data-attempt]"); if (at) viewResult(at.dataset.attempt);
  });
  if ("speechSynthesis" in window) { try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices(); } catch (e) { } }

  window.__app = { grade, normCoded, buildAttempt, whatsappText, viewResult };
  const pending = getStudent() && getAttempts().filter(x => x.sent === false).sort((x, y) => y.finishedAt - x.finishedAt)[0];
  if (pending) viewResult(pending.id);
  else getStudent() ? viewHome() : viewRegister(false);
})();
