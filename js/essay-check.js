/* =========================================================================
   Esse yoxlayıcısı — DİM 9-cu sinif, 26-cı tapşırıq (şəkillər üzrə hekayə)
   Meyarlar (cəmi 5 bal):
     1. Məzmun və tapşırığın icrası ........ 2 bal
     2. Ardıcıllıq və məntiqi əlaqə ......... 1 bal
     3. Qrammatika .......................... 1 bal
     4. Söz ehtiyatı ........................ 1 bal
     Cərimə (leksik + qrammatik + orfoqrafik səhvlərin cəmi):
       0–2 səhv → 0 ; 3–5 səhv → −0.5 ; 6+ səhv → −1
   Qrammatika/orfoqrafiya səhvlərini LanguageTool (pulsuz ictimai API) tapır.
   Qalan göstəricilər qaydalarla hesablanır. Nəticə avtomatikdir — müəllim
   yekun balı dəyişə bilər.
   ========================================================================= */
(function (root) {
  "use strict";

  // ---- Söz siyahıları ----------------------------------------------------
  const LINKERS = [
    "first of all", "at first", "firstly", "first", "secondly", "second", "thirdly", "third",
    "then", "next", "after that", "afterwards", "after a while", "later", "soon",
    "finally", "at last", "in the end", "eventually", "lastly",
    "suddenly", "all of a sudden", "unfortunately", "fortunately", "luckily", "sadly",
    "meanwhile", "at that moment", "immediately", "one day", "once upon a time",
    "the next day", "the next morning", "a few minutes later", "however", "also",
    "in addition", "because of this", "that's why", "so"
  ];
  const CONJUNCTIONS = [
    "so", "or", "but", "when", "while", "since", "because", "as", "after", "before",
    "until", "if", "that", "who", "which", "where", "although", "though", "and"
  ];
  const AND_CLAUSE = new Set("he she it they we i you then the his her my their our".split(" "));
  const STOPWORDS = new Set((
    "a an the and or but so of to in on at for with from by up down out into over under " +
    "is am are was were be been being have has had do does did will would can could shall should may might must " +
    "i you he she it we they me him her us them my your his its our their mine yours " +
    "this that these those there here then than when while as if because not no yes very too also just " +
    "what who which where why how all some any one two three"
  ).split(/\s+/));
  const IRREGULAR_PAST = new Set((
    "was were went saw came ran took got had said found fell made gave threw caught brought " +
    "began swam jumped thought felt left met told knew became bought sat stood heard " +
    "lost won wrote drew ate drank flew rode broke woke wore kept put cut hit let read " +
    "sang slept spent understood forgot did could would"
  ).split(/\s+/));

  // ---- Köməkçi funksiyalar -------------------------------------------------
  function words(text) {
    return (text.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) || []);
  }
  function sentences(text) {
    return text.split(/(?<=[.!?])\s+|\n+/).map(s => s.trim()).filter(s => /[A-Za-z]/.test(s));
  }
  function hasPhrase(lower, phrase) {
    const re = new RegExp("(^|[^a-z])" + phrase.replace(/[.*+?^${}()|[\]\\']/g, "\\$&") + "([^a-z]|$)");
    return re.test(lower);
  }
  function stemMatch(token, keyword) {
    token = token.toLowerCase(); keyword = keyword.toLowerCase();
    if (token === keyword) return true;
    const stem = keyword.length > 4 ? keyword.replace(/(e|ing|ed|s)$/, "") : keyword;
    return stem.length >= 3 && token.startsWith(stem) && token.length - stem.length <= 4;
  }
  function round(x) { return Math.round(x * 10) / 10; }

  // Britaniya/Amerika yazılış variantları səhv sayılmasın (colour/color, realise/realize…)
  function isSpellingVariant(word, sugg) {
    if (!word || !sugg) return false;
    const a = word.toLowerCase(), b = sugg.toLowerCase();
    const swaps = [["our", "or"], ["ise", "ize"], ["isation", "ization"], ["re", "er"], ["ll", "l"], ["ogue", "og"]];
    return swaps.some(([x, y]) => a.replace(x, y) === b || a.replace(y, x) === b);
  }

  // ---- LanguageTool -------------------------------------------------------
  const COUNTED = {
    TYPOS: "Orfoqrafiya",
    CASING: "Orfoqrafiya (böyük/kiçik hərf)",
    GRAMMAR: "Qrammatika",
    CONFUSED_WORDS: "Leksika (söz seçimi)",
    COLLOCATIONS: "Leksika (söz birləşməsi)",
    NONSTANDARD_PHRASES: "Leksika",
    SEMANTICS: "Leksika (məna)",
    MISC: "Qrammatika"
  };

  async function languageTool(text, url) {
    const body = new URLSearchParams({ text, language: "en-GB", level: "default" });
    const delays = [0, 4000, 12000];
    let lastErr;
    for (const d of delays) {
      if (d) await new Promise(r => setTimeout(r, d));
      try {
        const res = await fetch(url, { method: "POST", body,
          headers: { "Content-Type": "application/x-www-form-urlencoded", "Accept": "application/json" } });
        if (res.status === 429) { lastErr = new Error("rate_limited"); continue; }
        if (!res.ok) { lastErr = new Error("HTTP " + res.status); continue; }
        return await res.json();
      } catch (e) { throw e; }   // şəbəkə/bloklama xətası — gözləmədən sadə yoxlamaya keç
    }
    throw lastErr || new Error("LanguageTool əlçatan deyil");
  }

  // LanguageTool cavabını DİM-in səhv növlərinə çevirir
  function classifyMatches(text, matches) {
    const errors = [], hints = [];
    for (const m of matches || []) {
      const cat = (m.rule && m.rule.category && m.rule.category.id) || "MISC";
      const issue = (m.rule && m.rule.issueType) || "";
      const bad = text.substr(m.offset, m.length);
      const sugg = (m.replacements || []).slice(0, 3).map(r => r.value);
      const item = { offset: m.offset, length: m.length, text: bad, suggestions: sugg,
        message: m.message || "", ruleId: m.rule ? m.rule.id : "" };
      if (cat === "TYPOS") {
        const before = text.slice(0, m.offset).trimEnd();
        const sentenceStart = before === "" || /[.!?]$/.test(before);
        if (/^[A-Z][a-z]+$/.test(bad) && !sentenceStart) {   // qəhrəmanın adı — səhv deyil
          hints.push(Object.assign(item, { type: "Ad kimi qəbul edildi", counted: false })); continue;
        }
        if (sugg[0] && isSpellingVariant(bad, sugg[0])) continue;
      }
      let type = COUNTED[cat];
      if (cat === "MISC" && issue && issue !== "grammar") type = null;
      if (type) errors.push(Object.assign(item, { type, counted: true }));
      else if (!/WHITESPACE|COMMA_PARENTHESIS/.test(item.ruleId))
        hints.push(Object.assign(item, { type: cat === "PUNCTUATION" ? "Durğu işarəsi (tövsiyə)" : "Üslub (tövsiyə)", counted: false }));
    }
    return { errors, hints };
  }

  // İnternet olmadıqda sadə yerli yoxlamalar
  function localChecks(text) {
    const errors = [];
    const reI = /(^|[^A-Za-z])(i)(?=[^A-Za-z']|'m|$)/g; let m;
    while ((m = reI.exec(text))) errors.push({ offset: m.index + m[1].length, length: 1, text: "i",
      suggestions: ["I"], message: "The pronoun 'I' is always written with a capital letter.", type: "Orfoqrafiya (böyük/kiçik hərf)", counted: true });
    const reDup = /\b([A-Za-z]+)\s+\1\b/gi;
    while ((m = reDup.exec(text))) errors.push({ offset: m.index, length: m[0].length, text: m[0],
      suggestions: [m[1]], message: "The word is repeated.", type: "Leksika", counted: true });
    const reStart = /(^|[.!?]\s+)([a-z])/g;
    while ((m = reStart.exec(text))) errors.push({ offset: m.index + m[1].length, length: 1, text: m[2],
      suggestions: [m[2].toUpperCase()], message: "A sentence should start with a capital letter.", type: "Orfoqrafiya (böyük/kiçik hərf)", counted: true });
    const seen = new Set();
    return errors.sort((a, b) => a.offset - b.offset).filter(e => !seen.has(e.offset) && seen.add(e.offset));
  }

  // ---- Əsas qiymətləndirmə (sinxron, LanguageTool nəticəsi ilə) ----------
  function score(text, opts, lt) {
    opts = opts || {};
    const raw = (text || "").trim();
    const W = words(raw);
    const wc = W.length;
    const S = sentences(raw);
    const lower = " " + raw.toLowerCase().replace(/\s+/g, " ") + " ";
    const errors = lt ? lt.errors : [];
    const hints = lt ? lt.hints : [];
    const counted = errors.filter(e => e.counted);
    const nErr = counted.length;
    const grammarErr = counted.filter(e => e.type.startsWith("Qrammatika")).length;
    const typoErr = counted.filter(e => e.type.startsWith("Orfoqrafiya")).length;
    const flags = [];

    // Şəkillərə uyğunluq (açar sözlər)
    const kw = opts.keywords || [];
    const perPicture = kw.map(list => {
      const hit = list.filter(k => W.some(t => stemMatch(t, k)));
      return { found: hit, ok: hit.length > 0 };
    });
    const coverage = perPicture.filter(p => p.ok).length;
    const pastVerbs = W.filter(t => /ed$/i.test(t) && t.length > 3 || IRREGULAR_PAST.has(t.toLowerCase()));
    const names = [...new Set(W.filter((t, i) => /^[A-Z][a-z]{2,}$/.test(t) && i > 0 &&
      !/[.!?]\s*$/.test(raw.slice(0, raw.indexOf(t)).trim()) && !STOPWORDS.has(t.toLowerCase())))];
    const linkersFound = LINKERS.filter(l => hasPhrase(lower, l))
      .filter((l, i, arr) => !arr.some(o => o !== l && o.includes(l) && o.length > l.length));
    const complex = S.filter(s => {
      const sw = words(s).map(w => w.toLowerCase());
      return CONJUNCTIONS.some(c => {
        if (c !== "and") return sw.includes(c);
        // "and" yalnız iki cümləni birləşdirəndə sayılır: "...and the boy was happy"
        return sw.length >= 8 && sw.some((w, i) => w === "and" && AND_CLAUSE.has(sw[i + 1]));
      });
    });
    const avgLen = S.length ? wc / S.length : 0;

    // Söz ehtiyatı: təkrarlar və müxtəliflik
    const content = W.map(t => t.toLowerCase()).filter(t => !STOPWORDS.has(t) && t.length > 2 &&
      !names.map(n => n.toLowerCase()).includes(t));
    const freq = {}; content.forEach(t => freq[t] = (freq[t] || 0) + 1);
    // Şəkildəki əsas əşya/qəhrəman sözləri (açar sözlər) təbii olaraq təkrarlanır — onlar üçün hədd 6, qalanlar üçün 4
    const kwFlat = (opts.keywords || []).flat().map(k => k.toLowerCase());
    const isKw = w => kwFlat.some(k => stemMatch(w, k));
    const repeated = Object.entries(freq).filter(([w, c]) => c >= (isKw(w) ? 6 : 4)).map(([w, c]) => w + " (" + c + " dəfə)");
    const ttr = content.length ? new Set(content).size / content.length : 0;

    const surname = (opts.studentSurname || "").trim();
    const wroteSurname = surname.length > 2 && new RegExp("\\b" + surname + "\\b", "i").test(raw);

    // 1. Məzmun (2)
    let c1, c1why;
    const hasKw = kw.length > 0;
    if (wc < 20) { c1 = 0; c1why = "Yazının həcmi 20 sözdən azdır (" + wc + " söz)."; }
    else if (wroteSurname) { c1 = 0; c1why = "Yazıda şagirdin soyadı yazılıb — DİM qaydasına görə yazı qiymətləndirilmir."; }
    else if (hasKw && coverage === 0) { c1 = 0; c1why = "Yazı şəkillərə istinad etmir, mövzudan kənardır."; }
    else if (wc >= 35 && (!hasKw || coverage === kw.length) && pastVerbs.length >= 3) {
      c1 = 2; c1why = "Hekayə hər üç şəkli əhatə edir, həcm " + wc + " sözdür" + (names.length ? ", qəhrəmanlara ad verilib (" + names.join(", ") + ")" : "") + ".";
    } else {
      c1 = 1;
      const why = [];
      if (wc < 35) why.push("həcm " + wc + " sözdür (2 bal üçün 35+ söz lazımdır)");
      if (hasKw && coverage < kw.length) why.push("şəkillərdən " + (kw.length - coverage) + " ədədi hekayədə əks olunmayıb");
      if (pastVerbs.length < 3) why.push("hekayə kimi deyil, daha çox təsvir xarakterlidir (keçmiş zaman feilləri azdır)");
      c1why = why.join("; ") + ".";
      c1why = c1why.charAt(0).toUpperCase() + c1why.slice(1);
    }
    if (!hasKw) flags.push("Bu sınaqda şəkillərin açar sözləri yoxdur — şəkillərə uyğunluğu müəllim yoxlamalıdır.");

    const zeroAll = c1 === 0;

    // 2. Ardıcıllıq və əlaqə (1)
    let c2, c2why;
    if (zeroAll) { c2 = 0; c2why = "Məzmun 0 bal olduğu üçün qiymətləndirilmir."; }
    else if (linkersFound.length >= 3 && S.length >= 3) { c2 = 1; c2why = "Bağlayıcı vasitələr işlənib: " + linkersFound.join(", ") + "."; }
    else if (linkersFound.length >= 1 || S.length >= 2) { c2 = 0.5; c2why = linkersFound.length ? "Bağlayıcı vasitələr azdır: " + linkersFound.join(", ") + " (1 bal üçün ən azı 3 müxtəlif: first, then, suddenly, finally…)." : "Fikirlər ardıcıldır, amma bağlayıcı vasitələr (first, then, suddenly, finally…) işlənməyib."; }
    else { c2 = 0; c2why = "Fikirlər arasında əlaqə yoxdur."; }

    // 3. Qrammatika (1)
    let c3, c3why;
    if (zeroAll) { c3 = 0; c3why = "Məzmun 0 bal olduğu üçün qiymətləndirilmir."; }
    else if (complex.length >= 2 && grammarErr <= 3 && avgLen >= 6) { c3 = 1; c3why = complex.length + " mürəkkəb cümlə (so, because, when, while… ilə) qurulub, qrammatik səhv azdır."; }
    else if (S.length >= 2) {
      c3 = 0.5;
      c3why = complex.length < 2 ? "Cümlələr əsasən qısa və sadədir; bağlayıcılarla (because, when, while, so) mürəkkəb cümlə azdır (" + complex.length + ")." :
        "Mürəkkəb cümlələr var, amma qrammatik səhvlər çoxdur (" + grammarErr + ").";
    } else { c3 = 0; c3why = "Cümlələr yarımçıqdır və ya tək cümlədir."; }

    // 4. Söz ehtiyatı (1)
    let c4, c4why;
    if (zeroAll) { c4 = 0; c4why = "Məzmun 0 bal olduğu üçün qiymətləndirilmir."; }
    else if (ttr >= 0.6 && repeated.length === 0 && typoErr <= 2) { c4 = 1; c4why = "Sözlər müxtəlifdir, təkrar yoxdur."; }
    else if (ttr >= 0.4) {
      c4 = 0.5; const why = [];
      if (repeated.length) why.push("təkrarlanan sözlər: " + repeated.join(", "));
      if (typoErr > 2) why.push("orfoqrafiya səhvləri çoxdur (" + typoErr + ")");
      if (ttr < 0.6) why.push("söz ehtiyatı məhduddur");
      c4why = why.join("; ") + "."; c4why = c4why.charAt(0).toUpperCase() + c4why.slice(1);
    } else { c4 = 0; c4why = "Söz bazası çox məhduddur, təkrarlar çoxdur."; }

    // Cərimə
    const penalty = zeroAll ? 0 : (nErr <= 2 ? 0 : nErr <= 5 ? 0.5 : 1);
    const subtotal = c1 + c2 + c3 + c4;
    const total = Math.max(0, round(subtotal - penalty));
    if (!lt) flags.push("Qrammatik və orfoqrafik yoxlama internet problemi səbəbindən tam aparılmadı — yalnız sadə yoxlamalar edildi.");

    return {
      total, max: 5, penalty, errorCount: nErr,
      criteria: [
        { name: "Məzmun və tapşırığın yerinə yetirilməsi", score: c1, max: 2, why: c1why },
        { name: "Ardıcıllıq və məntiqi əlaqə", score: c2, max: 1, why: c2why },
        { name: "Qrammatika", score: c3, max: 1, why: c3why },
        { name: "Söz ehtiyatı", score: c4, max: 1, why: c4why }
      ],
      stats: { words: wc, sentences: S.length, complex: complex.length, linkers: linkersFound,
        names, repeated, coverage, pictures: kw.length, perPicture, pastVerbs: pastVerbs.length },
      errors, hints, flags, ltOk: !!lt
    };
  }

  async function check(text, opts) {
    opts = opts || {};
    let lt = null;
    if ((text || "").trim().length > 0 && opts.languageToolUrl) {
      try {
        const data = await languageTool(text, opts.languageToolUrl);
        lt = classifyMatches(text, data.matches);
      } catch (e) {
        lt = null;
      }
    }
    if (!lt) {
      const local = localChecks(text || "");
      const r = score(text, opts, { errors: local, hints: [] });
      r.ltOk = false;
      r.flags.push("Qrammatik və orfoqrafik yoxlama internet problemi səbəbindən tam aparılmadı — yalnız sadə yoxlamalar edildi. Nəticə səhifəsində «Esseni yenidən yoxla» düyməsini sınayın.");
      return r;
    }
    return score(text, opts, lt);
  }

  const api = { LINKERS, check, score, classifyMatches, localChecks, words, sentences, isSpellingVariant };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.EssayChecker = api;
})(typeof window !== "undefined" ? window : globalThis);
