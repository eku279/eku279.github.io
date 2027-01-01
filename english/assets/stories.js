// The story shelf: listen first, sentence by sentence, and open the text afterwards. Needs app.js before it.
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const EN = document.documentElement.lang === "en", T = (uk, en) => EN ? en : uk;
const synth = window.speechSynthesis;
document.body.classList.add("js");

// Which stories have been read: kept in this browser only, apart from the progress of the lessons.
const KEY = "english-stories";
let read = {};
try { read = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(read)); } catch (e) {} };

let voice = null;
const pick = () => {
  const v = synth.getVoices().filter(x => /^en[-_]/i.test(x.lang));
  voice = v.find(x => /^en[-_]US/i.test(x.lang) && /samantha|google|natural|aria|jenny/i.test(x.name)) || v.find(x => /^en[-_]US/i.test(x.lang)) || v[0] || null;
};
if (synth) { pick(); synth.addEventListener && synth.addEventListener("voiceschanged", pick); } else $("#nosound").hidden = false;

let now = null, turn = 0;   // the story that is speaking; a new turn silences everything before it
function stop() {
  turn++;
  if (synth) synth.cancel();
  if (now) now.idle();
  now = null;
}

$$(".story").forEach(box => {
  const id = box.id, go = $("[data-go]", box), slow = $("[data-slow]", box), show = $("[data-text]", box), ok = $("[data-ok]", box);
  const text = $(".reading", box), tip = $(".tip", box), bar = $(".bar", box), parts = $$(".reading>p>span", box);
  let at = 0, open = !synth;

  const draw = () => {
    text.hidden = !open; tip.hidden = !open || !synth;
    show.setAttribute("aria-expanded", open); show.textContent = open ? T("Сховати текст", "Hide the text") : T("Показати текст", "Show the text");
    box.classList.toggle("read", !!read[id]);
    ok.setAttribute("aria-pressed", !!read[id]); ok.textContent = read[id] ? T("Прочитано ✓", "Read ✓") : T("Позначити як прочитане", "Mark as read");
  };
  const mark = i => { parts.forEach((p, k) => p.classList.toggle("on", k === i)); };
  const label = on => { go.textContent = on ? T("Пауза", "Pause") : at ? T("Слухати далі", "Go on listening") : T("Слухати", "Listen"); };
  const me = { idle() { mark(-1); label(false); } };

  const say = async (from, one) => {
    stop(); now = me; const my = turn;
    if (!one) label(true);
    for (let i = from; i < parts.length; i++) {
      if (!one) { at = i; bar.hidden = false; $("i", bar).style.width = 100 * i / parts.length + "%"; }
      mark(i);
      const done = await new Promise(end => {
        const u = new SpeechSynthesisUtterance(parts[i].textContent);
        u.lang = "en-US"; if (voice) u.voice = voice;
        u.rate = slow.getAttribute("aria-pressed") === "true" ? 0.65 : id.startsWith("a0") ? 0.8 : 0.9;
        u.onend = () => end(true); u.onerror = () => end(false);
        me.u = u;   // keeps it alive: some browsers drop an utterance nobody holds, and its end never comes
        synth.speak(u);
      });
      if (my !== turn) return;
      if (!done) { stop(); return; }   // the voice failed: stay at this sentence
      if (one) { stop(); return; }
    }
    at = 0; $("i", bar).style.width = "100%"; stop();
  };

  if (synth) { $(".play", box).hidden = false; go.onclick = () => now === me && go.textContent === T("Пауза", "Pause") ? stop() : say(at); }
  slow.onclick = () => {
    const on = slow.getAttribute("aria-pressed") !== "true", talking = now === me && go.textContent === T("Пауза", "Pause");
    $$("[data-slow]").forEach(b => { b.setAttribute("aria-pressed", on); b.classList.toggle("ghost", !on); });
    if (talking) say(at);   // from the same sentence, at the new speed
  };
  show.onclick = () => { open = !open; draw(); };
  ok.hidden = false; ok.onclick = () => { if (read[id]) delete read[id]; else read[id] = 1; save(); draw(); };
  parts.forEach((p, i) => p.onclick = () => { if (synth && !String(getSelection())) say(i, true); });
  box.addEventListener("toggle", e => { if (e.target === box && !box.open && now === me) stop(); });
  draw();
});

// A word from the list, or leaving the page, ends the story that is speaking.
document.addEventListener("click", e => { if (e.target.closest(".say") && now) { turn++; now.idle(); now = null; } }, true);
addEventListener("pagehide", stop);

// stories.html#a2-1 opens that story
const byHash = () => { const s = document.getElementById(location.hash.slice(1)); if (s && s.matches(".story")) { s.open = true; s.scrollIntoView(); } };
byHash(); addEventListener("hashchange", byHash);
})();
