'use strict';
/* Music and sounds. Songs listed in FILES play from audio/<name>.mp3; all others are played live by the little synth below.
   "end" is Old 100th (Louis Bourgeois, 1551), public domain. The other synth tunes were written for this game.
   The three recorded tunes were made with Google Gemini. from and to are the loop, in seconds. */
const FILES = {
  road: { file: 'road.mp3', from: 16.93, to: 64.945, vol: .7 },
  night: { file: 'road.mp3', from: 16.93, to: 64.945, vol: .42, rate: .84 },
  camp: { file: 'camp.mp3', from: 7.17, to: 51.971, vol: .65 },
  battle: { file: 'battle.mp3', from: 4.18, to: 62.715, vol: .62 },
  keeper: { file: 'battle.mp3', from: 4.18, to: 62.715, vol: .68, rate: 1.06 }
};
const SONGS = {
  road: { bpm: 138, m: 'D5 2 B4 1 D5 1 G5 2 F#5 1 E5 1 D5 3 B4 1 G4 2 A4 2 B4 2 C5 1 B4 1 A4 2 F#4 2 G4 3 A4 1 B4 2 r 2 D5 2 B4 1 D5 1 G5 2 F#5 1 E5 1 D5 3 E5 1 D5 2 B4 2 C5 2 B4 2 A4 2 F#4 2 G4 6 r 2 E5 2 E5 1 F#5 1 G5 2 E5 2 D5 2 B4 2 G4 4 C5 2 C5 1 D5 1 E5 2 C5 2 B4 3 A4 1 B4 4 E5 2 F#5 2 G5 2 A5 2 B5 3 A5 1 G5 2 D5 2 E5 2 C5 2 A4 2 F#5 2 G5 6 r 2', c: 'G 8 G 8 D 8 G 8 G 8 G 8 Am 4 D 4 G 8 C 8 G 8 C 8 G 8 Em 8 G 8 C 4 D 4 G 8', drum: 1 },
  camp: { bpm: 104, m: 'F#4 2 A4 2 D5 2 C#5 2 B4 2 A4 2 B4 2 D5 2 B4 2 A4 6 G4 2 B4 2 A4 2 F#4 2 A4 2 F#4 2 E4 2 F#4 2 G4 2 A4 6 F#4 2 A4 2 D5 2 C#5 2 D5 2 E5 2 F#5 2 E5 2 D5 2 B4 6 G4 2 B4 2 D5 2 C#5 2 A4 2 F#4 2 E4 2 G4 2 C#5 2 D5 6', c: 'D 6 A 6 G 6 D 6 G 6 D 6 Em 6 A 6 D 6 A 6 Bm 6 G 6 G 6 D 6 A 6 D 6' },
  battle: { bpm: 176, m: 'A4 1 A4 1 C5 1 A4 1 E5 2 D5 1 C5 1 B4 1 B4 1 D5 1 B4 1 F5 2 E5 2 A4 1 A4 1 C5 1 A4 1 E5 2 D5 1 C5 1 G5 1 F5 1 E5 1 D5 1 E5 4 F5 2 E5 1 D5 1 C5 2 A4 2 G5 2 F5 1 E5 1 D5 2 B4 2 C5 1 D5 1 E5 1 F5 1 E5 2 G#4 2 A4 2 E5 2 A5 4', c: 'Am 8 G 8 Am 8 E 8 F 8 G 8 E 8 Am 8', drum: 2 },
  end: { bpm: 92, m: 'G4 4 G4 2 F#4 2 E4 2 D4 2 G4 2 A4 2 B4 4 B4 4 B4 2 B4 2 A4 2 G4 2 C5 2 B4 2 A4 4 G4 4 A4 2 B4 2 A4 2 G4 2 E4 2 F#4 2 G4 4 D5 4 B4 2 G4 2 A4 2 C5 2 B4 2 A4 2 G4 4', c: 'G 4 G 2 D 2 Em 2 G 2 G 2 D 2 G 4 G 4 G 2 G 2 D 2 Em 2 C 2 G 2 D 4 Em 4 D 2 G 2 D 2 Em 2 C 2 D 2 G 4 G 4 G 2 Em 2 D 2 Am 2 G 2 D 2 G 4' }
};
SONGS.keeper = { ...SONGS.battle, bpm: 190, up: 2 };
SONGS.night = { ...SONGS.road, bpm: 104, up: -5, drum: 0, soft: 1 };
const NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const freq = m => 440 * 2 ** ((m - 69) / 12);
{ const s = document.createElement('script'); s.src = '/buzz.js'; document.head.append(s); }   // vibration on Android phones
const FEEL = { tap: 'tap', back: 'tap', bump: 'soft', hit: 'hit', strong: 'thud', weak: 'soft', down: 'hurt', spot: 'start', wild: 'start', eat: 'soft', heal: 'soft', coin: 'pick', save: 'good', level: 'win', join: 'win', grow: 'win' };
const Snd = {
  ac: null, out: null, mute: false, want: null, now: null, buf: {}, asked: {},
  start() { if (this.ac) { if (this.ac.state !== 'running') this.ac.resume().catch(() => {}); return; }
    try { this.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    const a = this.ac; this.out = a.createGain(); this.out.gain.value = this.mute ? 0 : .8; this.out.connect(a.destination);
    const n = a.createBuffer(1, a.sampleRate, a.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = n;
    const w = duty => { const r = new Float32Array(24), i = new Float32Array(24); for (let k = 1; k < 24; k++) { r[k] = 2 / (k * Math.PI) * Math.sin(k * Math.PI * duty); } return a.createPeriodicWave(r, i); };
    this.p25 = w(.25); this.p50 = w(.5); if (this.want) this.music(this.want, 1); setInterval(() => this.feed(), 60); },
  setMute(m) { this.mute = m; if (this.out) this.out.gain.setTargetAtTime(m ? 0 : .8, this.ac.currentTime, .03); },
  tone(f, t, len, vol, wave, to, dest) { const a = this.ac, o = a.createOscillator(), g = a.createGain(); wave === 'tri' ? o.type = 'triangle' : o.setPeriodicWave(wave || this.p25); o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.setTargetAtTime(vol * .6, t + .02, .08); g.gain.setTargetAtTime(0, t + len * .86, .02); o.connect(g).connect(dest || this.out); o.start(t); o.stop(t + len + .1); },
  hiss(t, len, vol, hp = 3000, dest) { const a = this.ac, s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter(); s.buffer = this.noise; s.loop = true; f.type = 'highpass'; f.frequency.value = hp; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(f).connect(g).connect(dest || this.out); s.start(t, Math.random() * .5); s.stop(t + len + .02); },
  parse(s) { const p = s.split(' '), r = []; let t = 0; for (let i = 0; i < p.length; i += 2) { const l = +p[i + 1]; if (p[i] !== 'r') r.push([p[i], t, l]); t += l; } return [r, t]; },
  music(n, force) { this.want = n; if (!this.ac || (this.now === n && !force)) return; this.now = n;
    if (this.bus) { const b = this.bus, s = this.src; b.gain.setTargetAtTime(0, this.ac.currentTime, .12); setTimeout(() => { try { s && s.stop(); } catch {} b.disconnect(); }, 900); } this.src = null; this.song = null; this.bus = null;
    if (!n) return; const g = this.bus = this.ac.createGain(); g.gain.value = 1; g.connect(this.out);
    const f = FILES[n]; if (f) { if (this.buf[f.file]) return this.loop(f, g); this.load(f).then(() => this.now === n && this.bus === g && this.loop(f, g)).catch(() => { delete FILES[n]; if (this.now === n) this.music(n, 1); }); return; }
    const s = SONGS[n]; if (!s) return; const [m, len] = this.parse(s.m), [c] = this.parse(s.c), q = 30 / s.bpm, ev = [], up = s.up || 0;
    for (const [x, t, l] of m) ev.push([t, 0, NOTE[x.slice(0, -1)] + 12 * (+x.slice(-1) + 1) + up, l]);
    for (const [x, t, l] of c) { const min = x.endsWith('m'), r = NOTE[min ? x.slice(0, -1) : x] + 48 + up, ch = [r, r + (min ? 3 : 4), r + 7, r + 12]; for (let i = 0; i < l; i++) ev.push([t + i, 1, ch[s.drum ? [0, 2, 1, 2][i % 4] : [0, 1, 2, 1, 3, 2][i % 6]] + 12, 1]); for (let i = 0; i < l; i += 2) ev.push([t + i, 2, (i % 4 ? r + 7 : r) - 12, s.drum === 2 ? 1 : 2]); }
    if (s.drum) for (let i = 0; i < len; i++) if (s.drum === 2 || i % 2 === 0) ev.push([i, 3, i % 8 === 4 ? 1 : 0, 1]);
    ev.sort((a, b) => a[0] - b[0]); this.song = { ev, len, q, i: 0, t0: this.ac.currentTime + .08, soft: s.soft, g }; this.feed(); },
  feed() { const s = this.song, a = this.ac; if (!s || a.state !== 'running') return; if (s.t0 + s.len * s.q < a.currentTime - 1) { s.t0 = a.currentTime + .05; s.i = 0; }
    for (;;) { if (s.i >= s.ev.length) { s.i = 0; s.t0 += s.len * s.q; } const [t, v, n, l] = s.ev[s.i], at = s.t0 + t * s.q; if (at > a.currentTime + .25) break; s.i++; if (at < a.currentTime - .02) continue; const L = l * s.q;
      if (v === 0) this.tone(freq(n), at, L * .92, s.soft ? .06 : .085, this.p50, 0, s.g); else if (v === 1) this.tone(freq(n), at, L * .7, .026, this.p25, 0, s.g); else if (v === 2) this.tone(freq(n), at, L * .85, .17, 'tri', 0, s.g); else this.hiss(at, n ? .11 : .035, n ? .07 : .035, n ? 1400 : 6000, s.g); } },
  load(f) { return this.asked[f.file] ??= fetch('audio/' + f.file).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => this.ac.decodeAudioData(b)).then(b => { this.buf[f.file] = b; }); },
  loop(f, g) { const s = this.src = this.ac.createBufferSource(); s.buffer = this.buf[f.file]; s.loop = true; if (f.to) { s.loopStart = f.from || 0; s.loopEnd = f.to; } if (f.rate) s.playbackRate.value = f.rate; g.gain.value = f.vol || .7; s.connect(g); s.start(); },
  fx(n) { window.Buzz?.(FEEL[n], n === 'bump' ? 400 : 60); const a = this.ac; if (!a || a.state !== 'running' || this.mute) return; const t = a.currentTime, S = (l, d, v = .09) => l.split(' ').forEach((x, i) => x !== 'r' && this.tone(freq(NOTE[x.slice(0, -1)] + 12 * (+x.slice(-1) + 1)), t + i * d, d * (i === l.split(' ').length - 1 ? 3 : .95), v, this.p25));
    ({ tap: () => this.tone(880, t, .04, .05, this.p50), back: () => this.tone(440, t, .05, .05, this.p50), move: () => this.tone(620, t, .025, .03, this.p50), bump: () => this.tone(120, t, .07, .1, this.p50, 80),
      hit: () => { this.hiss(t, .16, .22, 700); this.tone(220, t, .14, .12, this.p50, 70); }, strong: () => { this.hiss(t, .26, .32, 400); this.tone(330, t, .22, .16, this.p50, 50); }, weak: () => this.hiss(t, .08, .12, 2500), miss: () => this.tone(500, t, .16, .05, this.p25, 900),
      up: () => this.tone(330, t, .22, .07, this.p25, 780), low: () => this.tone(520, t, .24, .07, this.p25, 210), eat: () => [0, .09, .18].forEach(d => this.hiss(t + d, .05, .14, 1800)), down: () => this.tone(480, t, .42, .1, this.p50, 70),
      grass: () => this.hiss(t, .07, .04, 4200), spot: () => S('B5 E6', .07), wild: () => [0, 1, 2, 3, 4, 5].forEach(i => this.tone(260 + i * 110, t + i * .055, .05, .09, this.p25)),
      heal: () => S('G4 B4 D5 G5 D5 G5', .11), level: () => S('C5 E5 G5 C6', .09), join: () => S('G4 C5 E5 G5 E5 G5 C6', .11, .1), part: () => S('G4 G4 G4 C5 r E5 D5 E5 G5', .13, .11), coin: () => S('E6 A6', .06, .05), grow: () => S('C5 D5 E5 F#5 G#5 A#5 C6', .16, .07), save: () => S('E5 G5', .08, .06) }[n] || (() => {}))(); }
};
document.addEventListener('visibilitychange', () => { if (!Snd.ac) return; document.hidden ? Snd.ac.suspend() : Snd.ac.resume(); });
