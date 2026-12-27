"""Make the recordings of the level check: level/audio/<language>/<id>.mp3, from level/source/listening-*.txt.

    pip install sherpa-onnx soundfile numpy pypinyin praat-parselmouth
    python3 tools/level_voices.py MODELS [id ...]

MODELS is a folder with four unpacked archives from github.com/k2-fsa/sherpa-onnx/releases:
kokoro-multi-lang-v1_0 and -v1_1 (the voices, Kokoro, Apache 2.0) and sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17 and sherpa-onnx-whisper-small.en (speech recognition).
Each recording is written down again by the second model and compared with the text: Chinese by its pinyin with tones, English by its words.
If they differ, the next voice or speed is tried. Look at every line marked "check": there no voice was heard exactly right, and the closest one was kept.
The tone questions (ids with p) must also show the right melody in the voice itself, because a recognizer guesses tones from the words around.
Without ids it makes only the recordings that are missing.
"""
import difflib, re, subprocess, sys, tempfile
from pathlib import Path
import numpy as np, parselmouth, sherpa_onnx, soundfile as sf
from pypinyin import Style, pinyin

ROOT = Path(__file__).resolve().parent.parent
M = Path(sys.argv[1]); only = set(sys.argv[2:])
# speaker numbers of the two models, best first: (model, speaker)
VOICES = {("english", "f"): [(0, 3), (0, 2), (0, 9)], ("english", "m"): [(0, 16), (0, 14), (0, 12)],
          ("chinese", "f"): [(1, k) for k in (3, 5, 7, 10, 14, 20, 26, 32)] + [(0, k) for k in (47, 45, 48)],
          ("chinese", "m"): [(1, k) for k in (58, 60, 63, 66, 70, 76, 82, 90)] + [(0, k) for k in (50, 52, 49)]}
SPEED = {"english": [.82, .88, .94, 1, 1.03, 1.06, 1.08], "chinese": [.82, .88, .92, .98, 1.02, 1.05, 1.08]}
LV = ["a0", "a1", "a2", "b1", "b2", "c1", "c2"]


def clips(lang):
    for line in (ROOT / f"level/source/listening-{lang}.txt").read_text(encoding="utf-8").splitlines():
        if line and line[0] not in "#@":
            yield line.split("|")[:3]


TONES = {"a0-p1": [1, 0], "a0-p2": [3, 1], "a0-p3": [2, 0], "a1-p1": [3, 1], "a1-p2": [1, 4]}


def melody(x, rate, tones):
    """Does the pitch move as these tones should (0 = light, any)? Voiced stretches in semitones, one per syllable."""
    pitch = parselmouth.Sound(x.astype(float), rate).to_pitch(time_step=.005, pitch_floor=70, pitch_ceiling=450)
    f = pitch.selected_array["frequency"]; v = np.flatnonzero(f)
    if len(v) < 12: return False, "too little voice"
    runs = [r for r in np.split(v, np.flatnonzero(np.diff(v) > 3) + 1) if len(r) >= 8]
    if len(runs) == 1 and tones[1:] == [0]: runs, tones = [runs[0][:len(runs[0]) * 45 // 100]], tones[:1]  # māma has no pause in the voice
    if len(runs) != len(tones): return False, f"{len(runs)} voiced parts"
    mid = np.median(np.concatenate([f[r] for r in runs])); ok, note = True, []
    for r, tone in zip(runs, tones):
        y = 12 * np.log2(f[r] / mid); y = y[len(y) // 10: len(y) - len(y) // 10 or None]; k = max(0, len(y) // 5)
        start, end, low = np.median(y[:k]), np.median(y[-k:]), y.min(); note.append(f"{start:+.0f}>{low:+.0f}>{end:+.0f}")
        ok &= {0: True, 1: abs(end - start) < 2.2, 2: end - start > 2 or end - low > 3, 3: low < -1.5 or (start - low > 2), 4: start - end > 3.5}[tone]
    return bool(ok), " ".join(note)


def main():
    s = str
    # the voice silently skips an English word its dictionary lacks: such words get their sounds in level/source/pronunciation.txt
    base = (M / "kokoro-multi-lang-v1_0/lexicon-us-en.txt").read_text(encoding="utf-8")
    full = base.rstrip("\n") + "\n" + (ROOT / "level/source/pronunciation.txt").read_text(encoding="utf-8")
    known = {line.split(" ", 1)[0] for line in full.splitlines()}
    lost = {w for _, _, t in clips("english") for w in re.findall(r"[a-zé]+(?:'[a-z]+)?", t.lower())} - known
    if lost: raise SystemExit(f"add to level/source/pronunciation.txt: {sorted(lost)}")
    lexicon = M / "lexicon-level.txt"; lexicon.write_text(full, encoding="utf-8")
    def voice(folder):
        K = M / folder
        return sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
            kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=s(K / "model.onnx"), voices=s(K / "voices.bin"), tokens=s(K / "tokens.txt"),
                data_dir=s(K / "espeak-ng-data"), dict_dir=s(K / "dict"), lexicon=f"{lexicon},{K / 'lexicon-zh.txt'}"), num_threads=2)))
    tts = [voice("kokoro-multi-lang-v1_0"), voice("kokoro-multi-lang-v1_1")]
    A = M / "sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17"
    W = M / "sherpa-onnx-whisper-small.en"
    asr = {"english": sherpa_onnx.OfflineRecognizer.from_whisper(encoder=s(W / "small.en-encoder.int8.onnx"), decoder=s(W / "small.en-decoder.int8.onnx"), tokens=s(W / "small.en-tokens.txt"), num_threads=2),
           "chinese": sherpa_onnx.OfflineRecognizer.from_sense_voice(model=s(A / "model.int8.onnx"), tokens=s(A / "tokens.txt"), language="zh", use_itn=False, num_threads=2)}
    NUM = {"five": "5", "seven": "7", "two": "2", "nine": "9", "thirteen": "13", "twenty": "20", "ten": "10", "four": "4", "six fifteen": "615", "eight": "8", "euros": "€", "percent": "%", "nineties": "90s", "three": "3"}
    def norm(t, lang):
        t = t.lower()
        if lang == "english":
            for a, b in NUM.items(): t = re.sub(rf"\b{a}\b", b, t)
            t = "€".join(re.sub(r"€(\d+)", r"\1€", t).split("€"))
        t = re.sub(r"[^\w€%]|_", "", t).replace("é", "e")
        return [x[0] for x in pinyin(t, style=Style.TONE3)] if lang == "chinese" else list(t)
    for lang in ("english", "chinese"):
        out = ROOT / "level/audio" / lang; out.mkdir(parents=True, exist_ok=True)
        for i, sex, text in clips(lang):
            f = out / f"{i}.mp3"
            if (only and i not in only and f"{lang}/{i}" not in only) or (not only and f.exists()): continue
            lv = LV.index(i[:2]); n = int(i[-1]); vs = VOICES[lang, sex]; vs = vs[n % 2:] + vs[:n % 2]; best = None
            for speed in (SPEED[lang][lv], SPEED[lang][lv] + .1, SPEED[lang][lv] - .08):
                for model, sid in vs:
                    a = tts[model].generate(text, sid=sid, speed=speed)
                    x = np.array(a.samples, dtype=np.float32); loud = np.flatnonzero(np.abs(x) > .01)
                    if not len(loud): continue
                    x = x[max(0, loud[0] - 1200):loud[-1] + 3600]
                    quiet = np.zeros(int(a.sample_rate * .25), np.float32); x = np.concatenate([quiet, x, quiet])
                    x16 = np.interp(np.arange(0, len(x), a.sample_rate / 16000), np.arange(len(x)), x).astype(np.float32)
                    st = asr[lang].create_stream(); st.accept_waveform(16000, x16); asr[lang].decode_stream(st)
                    heard = st.result.text; miss = 1 - difflib.SequenceMatcher(None, norm(heard, lang), norm(text, lang)).ratio(); tune = ""
                    if i in TONES:
                        ok, tune = melody(x, a.sample_rate, TONES[i]); miss += 0 if ok else .5
                    if best is None or miss < best[0]: best = miss, x, a.sample_rate, heard, (model, sid, round(speed, 2)), tune
                    if miss == 0: break
                if best and best[0] == 0: break
            miss, x, rate, heard, who, tune = best
            with tempfile.NamedTemporaryFile(suffix=".wav") as w:
                sf.write(w.name, x, rate)
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", w.name, "-af", "loudnorm=I=-18:TP=-2", "-ar", "24000", "-ac", "1", "-b:a", "48k", s(f)], check=True)
            print("check" if miss else "ok   ", f"{lang}/{i}", f"{len(x) / rate:.1f}s", who, tune, f"\n      text:  {text}\n      heard: {heard}" if miss else "", flush=True)


if __name__ == "__main__":
    main()
