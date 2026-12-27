"""The plain, predictable half of the mistake-report agent. How it all fits together: .github/agent/README.md

    agent.py ask <issue.json> <recent.json> <owner> <prompt file>    write the question for Claude, or stop
    agent.py pack <answer.json> <folder>       save Claude's answer and changes, after looking for leaked keys
    agent.py check <folder>                    are the changes in this checkout ones the agent may make?
    agent.py tell <folder> <issue number>      write the texts for GitHub

Uses only the standard library. The report and Claude's words are treated as untrusted throughout.
"""
import json
import os
import re
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

A_DAY, EACH = 8, 3            # reports a day that the agent answers: in all, and from one person
FILES, LINES, GROWTH = 8, 80, 6000   # largest change: files, changed lines, characters added or removed
KINDS = {".html", ".json", ".md", ".txt", ".csv", ".js", ".css"}
CLOSED = re.compile(r"(^|/)(\.[^/]+|LICENSE[^/]*|google[^/]*|sw\.js|count\.js|privacy\.html|robots\.txt|sitemap\.xml)(/|$)|^tools/|^(chapters|sections|topics)/[^/]+/(en/)?index\.html$|^topics/map\.json$|(^|/)tests/|\.py$|\.sh$|\.ya?ml$")
CODE = re.compile(r"<\s*(?:script|iframe|object|embed|form|input|base|meta|link)\b|\bon[a-z]+\s*=|javascript:|data:text|\b(?:fetch|eval|import|Function|XMLHttpRequest|sendBeacon|WebSocket|atob)\s*\(|document\.(?:write|cookie)|localStorage|innerHTML", re.I)
LINK = re.compile(r"""(?:https?:)?//[^\s"'<>\\)`]+|(?:mailto|tel|sms|tg):[^\s"'<>\\)`]+""", re.I)
TEXT = re.compile(r"""'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`""", re.S)
KEY = re.compile(r"sk-ant-[\w-]{8,}|gh[pousr]_\w{20,}|github_pat_\w{20,}")
VERDICTS = {"fixed", "needs_edison", "nothing_wrong", "not_a_report"}

HELLO = {
    "uk": "Дякую за повідомлення! Його прочитав ШІ-помічник цього сайту. ",
    "en": "Thank you for the report! This site's AI assistant has read it. ",
    "zh": "谢谢你的反馈！本网站的AI助手已经看过了。",
}
NEXT = {
    "fixed": {
        "uk": "Він підготував виправлення. Едісон перевірить його, перш ніж воно з’явиться на сайті.",
        "en": "It has prepared a correction. Edison will check it before it goes on the site.",
        "zh": "它准备好了一处修改，Edison检查后才会放到网站上。",
    },
    "other": {
        "uk": "Далі це перегляне Едісон.",
        "en": "Edison will look at it next.",
        "zh": "接下来Edison会亲自查看。",
    },
}


def git(*a):
    return subprocess.run(["git", "-c", "core.quotepath=off", *a], check=True, capture_output=True).stdout.decode("utf-8", "replace")


def load(p):
    return json.loads(Path(p).read_text(encoding="utf-8"))


def output(**kw):
    with open(os.environ.get("GITHUB_OUTPUT", "/dev/stdout"), "a", encoding="utf-8") as f:
        for k, v in kw.items():
            f.write(f"{k}={v}\n")


def visible(s, limit):
    """What a person sees on GitHub: no hidden comments, no invisible characters."""
    s = re.sub(r"<!--.*?(-->|$)", "", s or "", flags=re.S)
    s = re.sub("[\u00ad\u180e\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff\ufe00-\ufe0f\U000e0000-\U000e0fff]", "", s)
    s = re.sub(r"[\x00-\x08\x0b-\x1f\x7f]", "", s).strip()
    return s[:limit] + (" […]" if len(s) > limit else "")


def plain(s, limit):
    """Claude's words, made harmless for a public GitHub text: no links, pictures, tags or mentions."""
    s = visible(s, limit)
    s = re.sub(r"!?\[([^\]]*)\]\([^)]*\)", r"\1", s)
    s = re.sub(r"(?:https?:)?//\S+|www\.\S+", "[link removed]", s)
    s = s.replace("&", "&amp;").replace("<", "&lt;").replace("@", "@\u2060").replace("`", "'")
    return re.sub(r"#(?=\d)", "#\u2060", s)


def ask(issue, recent, owner, target):
    i, rows = load(issue), load(recent)
    who, since = i["user"]["login"], (datetime.now(timezone.utc) - timedelta(days=1)).strftime("%Y-%m-%dT%H:%M:%SZ")
    if "pull_request" in i or i["state"] != "open":
        print("Not an open report."); return output(go="no")
    if who != owner:
        new = [r for r in rows if "pull_request" not in r and r["created_at"] >= since and r["user"]["login"] != owner]
        if len(new) > A_DAY or sum(r["user"]["login"] == who for r in new) > EACH:
            print("Too many reports today; this one waits for Edison."); return output(go="no")
    text = f"Title: {visible(i['title'], 300)}\n\n{visible(i.get('body'), 6000) or '(no text)'}"
    text = re.sub(r"</?\s*report\s*>", "", text, flags=re.I)
    Path(target).write_text(f"A visitor's report follows between the two tags. Work through it as your rules say.\n\n<report>\n{text}\n</report>\n", encoding="utf-8")
    output(go="yes")


def pack(answer, folder):
    out = Path(folder); out.mkdir(parents=True, exist_ok=True)
    raw = load(answer)
    a = raw.get("structured_output")
    if raw.get("is_error") or not isinstance(a, dict) or a.get("verdict") not in VERDICTS:
        sys.exit("Claude gave no usable answer: " + KEY.sub("[key]", str(raw.get("subtype") or raw.get("result")))[:200])
    a = {k: str(a.get(k, "")) for k in ("verdict", "language", "title", "note")}
    git("add", "-A")
    patch = git("diff", "--cached", "--binary") if a["verdict"] == "fixed" else ""
    text, secret = patch + json.dumps(a), os.environ.get("CLAUDE_CODE_OAUTH_TOKEN", "")
    if KEY.search(text) or (secret and secret in text):
        sys.exit("Stopped: something that looks like a key was in the answer.")
    (out / "answer.json").write_text(json.dumps(a, ensure_ascii=False), encoding="utf-8")
    (out / "change.patch").write_text(patch, encoding="utf-8")


def program(name, s):
    """The code of a page or script with the words taken out: only words may change, so this must stay the same."""
    if name.endswith(".html"):
        s = "\n".join(re.findall(r"<script\b.*?</script\s*>", s, flags=re.S | re.I))
    elif not name.endswith(".js"):
        return ""
    return TEXT.sub(lambda m: "".join(re.findall(r"\$\{.*?\}", m[0], flags=re.S)) if m[0][0] == "`" else "''", s)


def problems():
    """(reasons to refuse, things Edison should look at) for the uncommitted changes in this checkout."""
    bad, look, lines, growth = [], [], 0, 0
    rows = [r.split("\t") for r in git("diff", "HEAD", "--name-status", "--no-renames").splitlines()]
    numstat = {r.split("\t")[2]: r.split("\t")[:2] for r in git("diff", "HEAD", "--numstat", "--no-renames").splitlines()}
    if not rows:
        bad.append("nothing was changed")
    if len(rows) > FILES:
        bad.append(f"{len(rows)} files were changed")
    if git("diff", "HEAD", "--summary").strip():
        bad.append("a file was added, deleted or changed in kind")
    known = None
    for state, name in rows:
        if state != "M" or CLOSED.search(name) or Path(name).suffix.lower() not in KINDS:
            bad.append(f"{name} may not be changed"); continue
        if numstat[name][0] == "-":
            bad.append(f"{name} is not a text file"); continue
        lines += sum(map(int, numstat[name]))
        old, new = git("show", f"HEAD:{name}"), Path(name).read_text(encoding="utf-8", errors="replace")
        growth += abs(len(new) - len(old))
        if sorted(m.lower() for m in CODE.findall(new)) != sorted(m.lower() for m in CODE.findall(old)) or program(name, new) != program(name, old):
            bad.append(f"code was changed in {name}")
        if name.endswith(".json"):
            try:
                json.loads(new)
            except ValueError:
                bad.append(f"{name} can no longer be read")
        fresh = {x for x in set(LINK.findall(new)) - set(LINK.findall(old)) if not x.startswith("https://eku279.github.io/")}
        if fresh:
            bad.append(f"a link or contact was added or changed in {name}")
        numbers = lambda s: sorted(re.findall(r"\d[\d ()\u00a0-]{1,}\d", s))
        if numbers(old) != numbers(new):
            look.append(f"Numbers were changed in `{name}`. Please check them.")
        if name.endswith(".js"):
            look.append(f"`{name}` is part of a page's program. Please open that page after approving.")
    if lines > LINES or growth > GROWTH:
        bad.append("the change is larger than the agent may make")
    return bad, look


def check(folder):
    out = Path(folder)
    bad, look = problems()
    (out / "check.json").write_text(json.dumps({"bad": bad, "look": look}, ensure_ascii=False), encoding="utf-8")
    print("Refused: " + "; ".join(bad) if bad else "The change is one the agent may make.")
    output(ok="no" if bad else "yes")


def tell(folder, number):
    out, site = Path(folder), "https://github.com/" + os.environ["GITHUB_REPOSITORY"]
    a = load(out / "answer.json") if (out / "answer.json").exists() else None
    c = load(out / "check.json") if (out / "check.json").exists() else {"bad": [], "look": []}
    n, owner = int(number), os.environ["GITHUB_REPOSITORY"].split("/")[0]
    fixed = bool(a and a["verdict"] == "fixed" and (out / "final.patch").exists() and (out / "final.patch").stat().st_size)
    if not a:
        text = (f"@{owner} The assistant could not finish this report, so nothing was changed.\n\nPlease read the report yourself, or start it again: "
                f"[open this page]({site}/actions/workflows/mistakes.yml), choose **Run workflow** and type {n}. "
                "If this keeps happening, the Claude key has probably expired or the weekly limit is used up.")
    else:
        lang = a["language"] if a["language"] in HELLO else "en"
        note = "\n".join("> " + x for x in plain(a["note"], 1500).splitlines())
        if fixed:
            look = "".join(f"- {x}\n" for x in c["look"])
            (out / "title.txt").write_text(plain(re.sub(r"\s+", " ", a["title"]), 70) or f"Correction for report {n}", encoding="utf-8")
            (out / "pull.md").write_text(
                f"@{owner} A visitor reported a mistake, and the AI assistant prepared this correction.\n\n{note}\n\n"
                + (f"**Look at this first**\n\n{look}\n" if look else "")
                + "**What to do**\n\n- Right? Tap **Merge pull request**. It is on the site a minute or two later.\n"
                  "- Wrong? Tap **Close pull request**. Nothing changes.\n- To see the exact words, open **Files changed**.\n\n"
                  f"The links inside the site were checked and still work.\n\nFixes #{n}\n", encoding="utf-8")
        text = HELLO[lang] + NEXT["fixed" if fixed else "other"][lang]
        if a["verdict"] == "not_a_report":
            text = f"@{owner} The AI assistant doesn't think this is a report about a page, so it changed nothing.\n\n{note}"
        elif not fixed:
            why = {"needs_edison": "This one needs you.", "nothing_wrong": "The page looks right to the assistant."}.get(a["verdict"], "")
            if a["verdict"] == "fixed":
                why = "The assistant made a change, but the safety check refused it" + (f" ({plain('; '.join(c['bad']), 300)})" if c["bad"] else "") + "."
            text += f"\n\n---\n\n@{owner} {why} Nothing was changed.\n\n{note}"
    (out / "comment.md").write_text(text + "\n", encoding="utf-8")
    output(fixed="yes" if fixed else "no")


if __name__ == "__main__":
    {"ask": ask, "pack": pack, "check": check, "tell": tell}[sys.argv[1]](*sys.argv[2:])
