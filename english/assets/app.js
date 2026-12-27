(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
const en = (t, s, c = "") => { const e = el(t, { textContent: s, className: c }); e.lang = "en"; return e; };
const up = document.body.dataset.up || "";
// One script for both versions of the course: explanations in Ukrainian (/english/) or in English (/english/en/).
const EN = document.documentElement.lang === "en", T = (uk, eng) => EN ? eng : uk;

// ---------- saved progress (this browser only) ----------
const KEY = "english-a0-c2";
let S = { name: "", done: {}, box: {}, draft: {} };
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
// Once a lesson is done, the home page goes on from there and the placement result is no longer needed.
const best = (id, pct) => { S.done[id] = Math.max(S.done[id] || 0, pct); if (/^[abc]\d-\d+$/.test(id)) delete S.place; save(); };

// ---------- voice ----------
const synth = window.speechSynthesis;
let voice = null, run = 0;
const pickVoice = () => {
  const v = synth ? synth.getVoices().filter(x => /^en[-_]/i.test(x.lang)) : [];
  voice = v.find(x => /^en[-_]US/i.test(x.lang) && /samantha|google|natural|aria|jenny/i.test(x.name)) || v.find(x => /^en[-_]US/i.test(x.lang)) || v[0] || null;
};
if (synth) { pickVoice(); synth.addEventListener && synth.addEventListener("voiceschanged", pickVoice); }
else document.body.classList.add("nosound");
const slow = /^a0/.test(document.body.dataset.level) ? 0.8 : 0.9;
function speak(text, btn) {
  if (!synth) return Promise.resolve();
  synth.cancel(); $$(".say.on").forEach(b => b.classList.remove("on"));
  return new Promise(ok => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US"; if (voice) u.voice = voice; u.rate = slow;
    if (btn) btn.classList.add("on");
    u.onend = u.onerror = () => { btn && btn.classList.remove("on"); ok(); };
    synth.speak(u);
  });
}
async function chain(list) {
  const me = ++run;
  for (const [t, b] of list) { if (me !== run) return; if (b) b.scrollIntoView({ block: "nearest" }); await speak(t, b); }
}
document.addEventListener("click", e => {
  const b = e.target.closest(".say"); if (b) { run++; speak(b.dataset.say, b); }
});
$$("[data-play]").forEach(b => b.onclick = () => chain($$(".dlg .say").map(x => [x.dataset.say, x])));
$$("[data-read]").forEach(b => b.onclick = () => chain($$(".reading p").map(p => [p.textContent])));
$$("[data-hide]").forEach(b => b.onclick = () => {
  const on = document.body.classList.toggle("hideua");
  b.setAttribute("aria-pressed", on); b.textContent = on ? T("Показати переклад", "Show the translation") : T("Сховати переклад", "Hide the translation");
});

// ---------- exercises ----------
// soft sounds for the answers and their switch, from /sounds.js; the exercises work without it too
const fx = (n, v, wait) => window.Sounds?.play(n, v, wait);
const sfx = document.querySelector(".quiz,[data-drill],#go") && document.head.appendChild(el("script", { src: "/sounds.js" }));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => s.toLowerCase().replace(/[’‘`´]/g, "'").replace(/^'/, "").replace(/[.?!,]+$/g, "").replace(/\s+/g, " ").trim();
const KEEP = /^(I|I’m|Taras|Ukraine|Kyiv|Odesa|Lviv|English|Monday|Friday)$/;
const NOTE = { mc: "", gap: T("Впиши слово.", "Write the word."), ord: T("Склади речення.", "Put the sentence together."), lis: T("Послухай і вибери.", "Listen and choose.") };

function quiz(box, qs, finish) {
  box.textContent = "";
  let left = qs.length, right = 0;
  const end = el("div", { className: "score" }); end.setAttribute("aria-live", "polite");
  qs.forEach((q, i) => {
    const w = el("div", { className: "q" }), fb = el("p", { className: "fb" }); fb.setAttribute("aria-live", "polite");
    const done = (ok, answer) => {
      fb.className = "fb " + (ok ? "ok" : "no"); fx(ok ? "right" : "wrong");
      fb.append(ok ? T("Правильно. ", "Correct. ") : T("Правильна відповідь: ", "The right answer: ")); if (!ok) fb.append(en("b", answer), /[.?!]$/.test(answer) ? " " : ". ");
      if (q.w) fb.append(q.w);
      if (ok) right++; if (!--left) { if (right / qs.length >= .8) fx("done", 1, 650); finish(end, right, qs.length); }
    };
    const head = el("p", {}, `${i + 1}. `);
    if (q.t === "mc") {
      head.append(q.q);
      const o = el("div", { className: "opts" });
      shuffle(q.o.map((t, k) => [t, k])).forEach(([t, k]) => {
        const b = el("button", { type: "button", textContent: t === "–" ? T("без артикля", "no article") : t });
        b.onclick = () => { $$("button", o).forEach(x => { x.disabled = true; if (x.dataset.k == q.a) x.classList.add("ok"); }); if (k !== q.a) b.classList.add("no"); done(k === q.a, q.o[q.a] === "–" ? T("без артикля", "no article") : q.o[q.a]); };
        b.dataset.k = k; o.append(b);
      });
      w.append(head, o);
    } else if (q.t === "lis") {
      head.append(NOTE.lis);
      const o = el("div", { className: "opts" }), s = el("button", { className: "say", type: "button" });
      s.dataset.say = q.q; s.setAttribute("aria-label", T("Послухати", "Listen"));
      o.append(s);
      if (!synth) o.append(el("p", { className: "note", textContent: T("Цей браузер не вміє озвучувати текст. Пропусти завдання або відкрий урок в іншому браузері.", "This browser can’t read text aloud. Skip this exercise or open the lesson in another browser.") }));
      shuffle(q.o.map((t, k) => [t, k])).forEach(([t, k]) => {
        const b = el("button", { type: "button", textContent: t }); b.dataset.k = k;
        b.onclick = () => { $$("button:not(.say)", o).forEach(x => { x.disabled = true; if (x.dataset.k == q.a) x.classList.add("ok"); }); if (k !== q.a) b.classList.add("no"); done(k === q.a, q.o[q.a]); };
        o.append(b);
      });
      w.append(head, o);
    } else if (q.t === "gap") {
      const inp = el("input", { autocomplete: "off", spellcheck: false, autocapitalize: "off" }); inp.setAttribute("aria-label", T("Відповідь", "Answer")); inp.lang = "en";
      const [a, b] = q.q.includes("___") ? q.q.split("___") : [q.q + " ", ""];
      head.append(a, inp, b || "");
      const go = el("button", { type: "button", className: "btn ghost", textContent: T("Перевірити", "Check") });
      const check = () => { if (!inp.value.trim() || inp.disabled) return; inp.disabled = true; go.hidden = true; done(q.a.some(x => norm(x) === norm(inp.value)), q.a[0]); };
      go.onclick = check; inp.onkeydown = e => { if (e.key === "Enter") check(); };
      w.append(head, el("div", { className: "row" }, go));
    } else {
      head.append(NOTE.ord + " ", el("span", { textContent: q.q }));
      const words = q.a.replace(/[.?!]$/, "").split(" ").map((t, k) => k || KEEP.test(t) ? t : t[0].toLowerCase() + t.slice(1));
      const line = el("div", { className: "line" }), bank = el("div", { className: "bank" });
      let mix = shuffle(words); if (mix.join() === words.join()) mix = [...words].reverse();
      const go = el("button", { type: "button", className: "btn ghost", textContent: T("Перевірити", "Check"), disabled: true });
      mix.forEach(t => { const b = el("button", { type: "button", textContent: t }); b.onclick = () => { (b.parentNode === bank ? line : bank).append(b); go.disabled = bank.children.length > 0; }; bank.append(b); });
      go.onclick = () => { const got = $$("button", line).map(b => b.textContent).join(" "); $$("button", line).forEach(b => b.disabled = true); go.hidden = true; bank.hidden = true; done([q.a, ...(q.b || [])].some(x => norm(x) === norm(got)), q.a); };
      w.append(head, line, bank, el("div", { className: "row" }, go));
    }
    w.append(fb); box.append(w);
  });
  box.append(end);
  const put = () => { if (window.Sounds && box.isConnected && !$(".sfx", box)) box.prepend(Sounds.button()); };
  window.Sounds ? put() : sfx && sfx.addEventListener("load", put);
}

const data = $("#data") ? JSON.parse($("#data").textContent) : null;
const qbox = $(".quiz");
if (qbox && data) {
  const id = qbox.dataset.id;
  const start = () => quiz(qbox, data, (end, r, n) => {
    const pct = Math.round(100 * r / n); best(id, pct);
    end.append(el("p", { textContent: T(`Правильно ${r} з ${n}. `, `${r} of ${n} correct. `) + (pct >= 80 ? T("Можна йти далі.", "You can go on.") : T("Переглянь правило ще раз і спробуй знову.", "Look at the rule again and have another try.")) }));
    end.append(el("button", { type: "button", className: "btn ghost", textContent: T("Зробити вправи ще раз", "Do the exercises again"), onclick: () => { start(); qbox.scrollIntoView(); } }));
  });
  start();
}

// ---------- mistakes.html: practice by theme, search in the mistakes of all lessons ----------
$$("[data-drill]").forEach(b => {
  const box = b.parentNode, id = b.dataset.drill, hint = T("Вибери правильний варіант.", "Choose the right version.");
  const all = id ? data[id] : Object.values(data).flat(), n = id ? 8 : 10;
  let queue = [];
  const start = () => {
    if (queue.length < Math.min(n, all.length)) queue = shuffle(all);
    const out = el("div", { className: "quiz" });
    box.replaceChildren(el("p", { className: "note", textContent: hint, tabIndex: -1 }), out);
    quiz(out, queue.splice(0, n), (end, r, k) => {
      end.append(el("p", { textContent: T(`Правильно ${r} з ${k}.`, `${r} of ${k} correct.`) }), el("button", { type: "button", className: "btn ghost", textContent: T("Ще завдання", "More exercises"), onclick: () => { start(); box.scrollIntoView(); box.firstChild.focus({ preventScroll: true }); } }));
    });
  };
  b.onclick = () => { start(); box.firstChild.focus({ preventScroll: true }); };
});
const mfind = $("#mfind");
if (mfind) {
  const plain = s => s.toLowerCase().replace(/[’‘`´]/g, "'").replace(/\s+/g, " ").trim(), parts = $$("#all details");
  const rows = parts.map(d => [d, $$(".bad", d).map(b => [b, plain($("h3", b).textContent), $$("p", b).map(p => [p, plain(p.textContent)])])]);
  mfind.oninput = () => {
    const f = plain(mfind.value); let any = false;
    rows.forEach(([d, lessons]) => {
      let inLevel = false;
      lessons.forEach(([b, title, ps]) => {
        let shown = false;
        ps.forEach(([p, t]) => { const ok = !f || title.includes(f) || t.includes(f); p.hidden = !ok; shown = shown || ok; });
        b.hidden = !shown; inLevel = inLevel || shown;
      });
      d.hidden = !inLevel; d.open = !!f && inLevel; any = any || inLevel;
    });
    $("#mnone").hidden = any;
  };
  const openLevel = () => { const d = parts.find(x => x.id === location.hash.slice(1)); if (d) { d.open = true; d.scrollIntoView(); } };
  addEventListener("hashchange", openLevel); openLevel();
}

// ---------- drafts, name, progress marks ----------
$$("[data-draft]").forEach(t => { const k = t.dataset.draft; t.value = S.draft[k] || ""; t.oninput = () => { S.draft[k] = t.value; save(); }; });
const nm = $("#name");
const showName = () => $$("[data-name]").forEach(e => e.textContent = S.name);
if (nm) { nm.value = S.name; nm.oninput = () => { S.name = nm.value; save(); showName(); }; }
showName();
$$("[data-done]").forEach(e => { const p = S.done[e.dataset.done]; if (p != null) e.dataset.pct = p + "%"; });
$$("[data-prog]").forEach(e => {
  const re = new RegExp("^" + e.dataset.prog + "-\\d+$"), n = Object.keys(S.done).filter(k => re.test(k)).length;
  e.textContent = n ? T(`Пройдено уроків: ${n} з ${e.dataset.total}.`, `Lessons done: ${n} of ${e.dataset.total}.`) : "";
});
if (window.ORDER && $("#go")) {
  const last = ORDER.map(o => S.done[o[0]] != null).lastIndexOf(true), next = ORDER[last + 1];
  const first = S.place && ORDER.find(o => o[0] === S.place + "-01");
  if (first) { $("#go").href = first[1]; $("#go").textContent = T("Почати рівень ", "Start level ") + S.place.toUpperCase(); }
  else if (last >= 0 && next) { $("#go").href = next[1]; $("#go").textContent = T("Продовжити: ", "Continue: ") + next[2]; }
}

// ---------- tests ----------
const tbox = $("#test");
if (tbox && window.TESTS) {
  const load = () => {
    const id = (location.hash.slice(1) || "a0"), full = !id.includes("-");
    const keys = Object.keys(TESTS).filter(k => full ? k.startsWith(id + "-") : k === id);
    if (!keys.length) { $("#ti").textContent = T("Такого тесту ще немає. Вибери рівень на головній сторінці.", "There is no such test yet. Choose a level on the home page."); tbox.textContent = ""; return; }
    const L = id.slice(0, 2).toUpperCase();
    $("#tt").textContent = full ? T(`Тест рівня ${L}`, `${L} level test`) : T(`Тест: ${UNITS[id]}`, `Test: ${UNITS[id]}`);
    document.title = $("#tt").textContent + T(" | Англійська A0–C2", " | English A0–C2");
    const per = full ? Math.max(4, Math.ceil(24 / keys.length)) : 12;
    const usable = q => synth || q.t !== "lis";
    const qs = shuffle(keys.flatMap(k => shuffle(TESTS[k].filter(usable)).slice(0, per)));
    $("#ti").textContent = T(`${qs.length} завдань з уроків. Щоразу вони інші. Щоб рухатися далі, набери 80%.`, `${qs.length} exercises from the lessons. They are different every time. To move on, get 80%.`);
    quiz(tbox, qs, (end, r, n) => {
      const pct = Math.round(100 * r / n); best("t-" + id, pct);
      const nl = { a0: "a1", a1: "a2", a2: "b1", b1: "b2", b2: "c1", c1: "c2" }[id];
      const next = nl && [nl + ".html", (Object.keys(TESTS).some(k => k.startsWith(nl + "-")) ? T("Почати рівень ", "Start level ") : T("Подивитися, що буде на ", "See what is in ")) + nl.toUpperCase()];
      end.append(el("p", { textContent: T(`Правильно ${r} з ${n}, це ${pct}%. `, `${r} of ${n} correct, that is ${pct}%. `) + (pct >= 80 ? T("Чудовий результат, рухайся далі!", "A great result, move on!") : T("Повтори уроки, у яких були помилки, і спробуй ще раз.", "Review the lessons where you made mistakes and try again.")) }));
      const row = el("div", { className: "tools" });
      row.append(full && pct >= 80 && next ? el("a", { className: "btn", href: next[0], textContent: next[1] }) : el("a", { className: "btn", href: id.slice(0, 2) + ".html", textContent: T("До уроків", "To the lessons") }));
      row.append(el("button", { type: "button", className: "btn ghost", textContent: T("Інший варіант тесту", "Another version of the test"), onclick: () => { load(); scrollTo(0, 0); } }));
      end.append(row);
    });
  };
  addEventListener("hashchange", load); load();
}

// ---------- placement: which level to start from ----------
// Up to five questions a level: four right answers lead a level up, two wrong ones a level down.
// The course starts at the lowest level that was not passed.
const pl = $("#place");
if (pl && data) {
  const LV = data.levels, N = LV.length, name = i => LV[i][0].toUpperCase();
  const show = (...k) => { pl.replaceChildren(...k); pl.firstChild.tabIndex = -1; pl.firstChild.focus({ preventScroll: true }); scrollTo(0, 0); };
  const opts = list => { const o = el("div", { className: "opts col" }); list.forEach(([t, f, c]) => o.append(el("button", { type: "button", textContent: t, onclick: f, className: c || (/[а-яіїєґ]/i.test(t) ? "ukr" : "") }))); return o; };
  const intro = () => {
    pl.replaceChildren(
      el("h1", { textContent: T("З якого рівня почати?", "Which level should you start with?") }),
      el("p", { textContent: T("Дай відповідь на кілька запитань. Вони стають легшими або важчими залежно від твоїх відповідей. Зазвичай їх 10–20, це приблизно 5 хвилин.", "Answer a few questions. They get easier or harder depending on your answers. There are usually 10–20 of them, which takes about 5 minutes.") }),
      el("h2", { textContent: T("Що ти вже вмієш англійською?", "What can you already do in English?") }),
      opts([
        [T("Поки нічого, починаю з нуля", "Nothing yet, I’m starting from zero"), () => result(-1, 0, [])],
        [T("Знаю окремі слова й фрази", "I know some words and phrases"), () => ask(0)],
        [T("Можу розповісти про себе й поставити просте запитання", "I can talk about myself and ask a simple question"), () => ask(1)],
        [T("Розмовляю на повсякденні теми, хоч і з помилками", "I talk about everyday topics, though with mistakes"), () => ask(2)],
        [T("Вільно читаю, дивлюся відео й розмовляю", "I read, watch videos and talk with ease"), () => ask(4)],
      ]));
  };
  const ask = start => {
    const pool = LV.map(l => shuffle(data.q[l[0]])), log = [];
    let lo = -1, hi = N, cur = start, r = 0, w = 0;
    const next = () => {
      const q = pool[cur].pop(), order = shuffle(q.o.map((t, k) => k));
      const pick = k => {
        log.push([q, k]);
        if (k === q.a) r++; else w++;
        if (r === 4) { lo = cur; cur++; r = w = 0; } else if (w === 2) { hi = cur; cur--; r = w = 0; }
        if (hi - lo === 1) result(lo, hi, log); else next();
      };
      const ua = t => /[а-яіїєґ]/i.test(t);
      show(el("p", { className: "crumb", textContent: T(`Запитання ${log.length + 1}`, `Question ${log.length + 1}`) }), ua(q.q) ? el("p", { className: "ask", textContent: q.q }) : en("p", q.q, "ask"),
        opts([...order.map(k => [q.o[k] === "–" ? T("без артикля", "no article") : q.o[k], () => pick(k)]), [T("Не знаю", "I don’t know"), () => pick(-1), "idk"]]));
    };
    next();
  };
  const result = (lo, hi, log) => {
    const i = Math.min(hi, N - 1), [id, title, can] = LV[i], link = (k, t) => el("a", { href: LV[k][0] + ".html", textContent: t });
    S.place = id; save();
    const why = hi === N ? T("Тобі вдалися завдання всіх рівнів, навіть C2. В уроках C2 багато риторики, історії слів і літератури, тож вибирай те, що цікаво.", "You managed the questions of every level, even C2. The C2 lessons have a lot of rhetoric, word history and literature, so choose what interests you.")
      : lo >= 0 ? T(`Завдання рівня ${name(lo)} тобі вдалися, а на ${name(i)} вже є чого навчитися.`, `You managed the ${name(lo)} questions, and at ${name(i)} there is something to learn.`) : "";
    const note = el("p", { className: "note" }, log.length ? T("Це приблизна оцінка: запитання перевіряють граматику й слова, а не вимову, слухання чи розмову. ", "This is a rough estimate: the questions check grammar and words, not pronunciation, listening or conversation. ") : "");
    if (i < N - 1) note.append(T("Якщо перші уроки будуть залегкі, перейди на ", "If the first lessons are too easy, go on to "), link(i + 1, name(i + 1)), i ? T(", а якщо заважкі, повернися на ", ", and if they are too hard, go back to ") : ".");
    else note.append(T("Якщо перші уроки будуть заважкі, повернися на ", "If the first lessons are too hard, go back to "));
    if (i) note.append(link(i - 1, name(i - 1)), ".");
    const again = el("button", { type: "button", className: "btn ghost", textContent: log.length ? T("Пройти ще раз", "Try again") : T("Усе-таки відповісти на запитання", "Answer the questions anyway"), onclick: () => { intro(); scrollTo(0, 0); } });
    const box = [el("h1", { textContent: T(`Починай з рівня ${name(i)}`, `Start with level ${name(i)}`) }), el("p", { className: "goal", textContent: `${title}. ${can}` })];
    if (why) box.push(el("p", { textContent: why }));
    box.push(el("div", { className: "tools" }, el("a", { className: "btn", href: id + "/01.html", textContent: T("Почати рівень ", "Start level ") + name(i) }), el("a", { className: "btn ghost", href: id + ".html", textContent: T("Усі уроки рівня", "All the lessons of the level") })), note);
    if (log.length) {
      const ol = el("ol", { className: "log" }), word = (q, k) => q.o[k] === "–" ? T("без артикля", "no article") : q.o[k];
      log.forEach(([q, k]) => ol.append(el("li", {}, el("span", { textContent: q.q }), " ", el("b", { className: k === q.a ? "ok" : "no", textContent: word(q, q.a) }),
        el("small", { textContent: (k === q.a ? T("Правильно.", "Correct.") : k < 0 ? T("Твоя відповідь: не знаю.", "Your answer: I don’t know.") : T(`Твоя відповідь: ${word(q, k)}.`, `Your answer: ${word(q, k)}.`)) + (q.w ? " " + q.w : "") }))));
      box.push(el("details", {}, el("summary", { textContent: T(`Мої відповіді: правильно ${log.filter(([q, k]) => k === q.a).length} з ${log.length}`, `My answers: ${log.filter(([q, k]) => k === q.a).length} of ${log.length} correct`) }), ol));
    }
    box.push(el("p", {}, again));
    show(...box);
  };
  intro();
}

// ---------- flashcards ----------
const deck = $("#deck");
if (deck && window.WORDS) {
  const DAY = 864e5, GAP = [0, 1, 3, 7, 16, 35, 90], list = $("#list"), card = $("#card"), dir = $("#dir"), find = $("#find");
  const levels = [...new Set(WORDS.map(w => w[4]))];
  levels.forEach(l => {
    deck.append(new Option(T(`Рівень ${l.toUpperCase()}: усі слова`, `Level ${l.toUpperCase()}: all words`), l));
    Object.keys(UNITS).filter(k => k.startsWith(l + "-")).forEach(k => deck.append(new Option(T(`${l.toUpperCase()}, розділ ${k.split("-")[1]}: ${UNITS[k]}`, `${l.toUpperCase()}, unit ${k.split("-")[1]}: ${UNITS[k]}`), k)));
  });
  const inDeck = () => { const seen = new Set(); return WORDS.filter(w => (deck.value.includes("-") ? w[4] + "-" + w[5] === deck.value : w[4] === deck.value) && !seen.has(w[0]) && seen.add(w[0])); };
  let queue = [];
  const due = w => { const b = S.box[w[0]]; return !b || b[1] <= Date.now(); };
  const row = w => {
    const s = el("button", { className: "say", type: "button" }); s.dataset.say = w[0].replace("…", ","); s.setAttribute("aria-label", T("Послухати: ", "Listen: ") + w[0]);
    return el("li", {}, s, el("div", {}, en("b", w[0]), " ", el("span", { className: "ipa", textContent: `/${w[1]}/` }), " ", el("span", { className: "ua", textContent: w[2] }), en("i", w[3])));
  };
  const show = () => {
    const f = find.value.trim().toLowerCase(), base = f ? WORDS.filter(w => (w[0] + " " + w[2]).toLowerCase().includes(f)) : inDeck();
    list.replaceChildren(...base.map(row));
    if (!base.length) list.append(el("li", { textContent: T("Такого слова в готових уроках ще немає.", "This word isn’t in the lessons yet.") }));
  };
  const next = () => {
    card.textContent = "";
    if (!queue.length) {
      card.append(el("div", { className: "flash" }, el("p", { textContent: T("На сьогодні в цьому наборі все. Слова повернуться, коли настане час їх повторити.", "That’s all in this set for today. The words will come back when it is time to review them.") }),
        el("button", { type: "button", className: "btn ghost", textContent: T("Пройти набір ще раз", "Go through the set again"), onclick: () => { queue = shuffle(inDeck()).slice(0, 20); next(); } })));
      return;
    }
    const w = queue[0], fromEn = dir.value === "en", f = el("div", { className: "flash" }), r = el("div", { className: "row" });
    const say = el("button", { className: "say", type: "button" }); say.dataset.say = w[0].replace("…", ","); say.setAttribute("aria-label", T("Послухати: ", "Listen: ") + w[0]);   // the button only stands beside the visible word
    if (fromEn) f.append(en("p", w[0], "w"), el("p", { className: "ipa", textContent: `/${w[1]}/` }), say); else f.append(el("p", { className: "w", textContent: w[2] }));
    const grade = ok => { const b = (S.box[w[0]] || [0])[0], n = ok ? Math.min(b + 1, GAP.length - 1) : 0; S.box[w[0]] = [n, Date.now() + GAP[n] * DAY - (n ? DAY / 4 : 0)]; save(); queue.shift(); if (!ok) queue.splice(Math.min(4, queue.length), 0, w); next(); };
    const flip = el("button", { type: "button", className: "btn", textContent: T("Показати відповідь", "Show the answer") });
    flip.onclick = () => {
      if (fromEn) f.append(el("p", { className: "w", textContent: w[2] })); else f.append(en("p", w[0], "w"), el("p", { className: "ipa", textContent: `/${w[1]}/` }), say);
      f.append(en("p", w[3]));
      r.replaceChildren(el("button", { type: "button", className: "btn ghost", textContent: T("Ще вчу", "Still learning"), onclick: () => grade(false) }), el("button", { type: "button", className: "btn", textContent: T("Знаю", "I know it"), onclick: () => grade(true) }));
      r.lastChild.focus({ preventScroll: true });
    };
    r.append(flip); card.append(f, r, el("p", { className: "note", textContent: T(`Залишилося карток: ${queue.length}`, `Cards left: ${queue.length}`) }));
  };
  const reset = () => { queue = shuffle(inDeck().filter(due)).slice(0, 20); next(); show(); };
  const h = location.hash.slice(1); if (h && [...deck.options].some(o => o.value === h)) deck.value = h;
  deck.onchange = reset; dir.onchange = next; find.oninput = show; reset();
}

// ---------- games: the script is /games/play.js, shared with the Chinese course ----------
const gbox = $("#games");
if (gbox && window.WordGames && window.WORDS) {
  const levels = [...new Set(WORDS.map(w => w[4]))], units = id => id.includes("-") ? [id] : Object.keys(UNITS).filter(k => k.startsWith(id + "-"));
  const sets = levels.flatMap(l => [{ id: l, name: T(`Рівень ${l.toUpperCase()}: усі слова`, `Level ${l.toUpperCase()}: all words`), group: T(`Рівень ${l.toUpperCase()}`, `Level ${l.toUpperCase()}`) }, ...units(l).map(k => ({ id: k, name: T(`${l.toUpperCase()}, розділ ${k.split("-")[1]}: ${UNITS[k]}`, `${l.toUpperCase()}, unit ${k.split("-")[1]}: ${UNITS[k]}`), group: T(`Рівень ${l.toUpperCase()}`, `Level ${l.toUpperCase()}`) }))]);
  const words = id => WORDS.filter(w => (id.includes("-") ? w[4] + "-" + w[5] : w[4]) === id).map(w => ({ w: w[0], r: w[1], m: w[2] }));
  const cut = s => s.replace(/[.?!]$/, "").split(" ").map((t, k) => k || KEEP.test(t) ? t : t[0].toLowerCase() + t.slice(1));
  // start with the unit after the last finished lesson's level, or with the one named in the address
  const last = Object.keys(S.done).filter(k => /^[abc]\d-u\d+$/.test(k)).map(k => k.replace("-u", "-")).filter(k => UNITS[k]).sort().pop();
  let game;
  const open = () => {
    if (game) game.stop();
    game = WordGames(gbox, {
      lang: "en", ui: EN ? "en" : "uk", sets, start: [location.hash.slice(1), last, S.place && S.place + "-1", "a0-1"].find(x => sets.some(s => s.id === x)),
      words, pool: id => words(id.slice(0, 2)),
      lines: id => units(id).flatMap(k => TESTS[k]).filter(q => q.t === "ord").map(q => ({ p: cut(q.a), also: (q.b || []).map(cut), full: q.a, m: q.q })),
      verse: id => { const v = VERSES[shuffle(units(id))[0]]; return { a: v[0], aRef: v[1] + ", BSB", b: v[2], bRef: v[3] + T(", переклад Івана Огієнка", ", Ivan Ohienko’s translation") }; },
      speak: t => { run++; speak(t.replace("…", ",")); }, voice: () => !!voice,
      cards: id => "words.html#" + id, full: EN ? "/pilgrim/#en" : "/pilgrim/#uk", chosen: id => history.replaceState(null, "", "#" + id),
    });
  };
  addEventListener("hashchange", open); open();
}
})();
