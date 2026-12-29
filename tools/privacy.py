"""Looks for private details in changes before they become public. Once pushed, a line stays in the history even if it is deleted later.

    python3 tools/privacy.py words.txt             check every commit that isn't on GitHub yet
    python3 tools/privacy.py words.txt --hook      the same, and again by itself before every push from this copy
    python3 tools/privacy.py words.txt --ok TEXT   TEXT was looked at and may be public (can be repeated)
    python3 tools/privacy.py --newest N            GitHub's own check of the newest N commits, without the word list

words.txt has one word, or the beginning of one, on each line; a number matches with any spaces in it. It is never kept in this repository.
Works in any repository: run it with the full path of this file. Needs git; reads PDFs with pdftotext and photo locations with Pillow.
"""
import io
import re
import shlex
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path

NOREPLY = re.compile(r"noreply@(github|anthropic)\.com|[^@\s]+@users\.noreply\.github\.com")
ALWAYS = {
    "key or token": r"sk-ant-[\w-]{40,}|sk-(?:proj-)?[A-Za-z0-9_-]{40,}|gh[pousr]_\w{30,}|github_pat_\w{30,}|AIza[\w-]{35}|AKIA[A-Z0-9]{16}\b|"
                    r"GOCSPX-[\w-]{20,}|ya29\.[\w-]{30,}|xox[abp]-[\w-]{20,}|\b\d{8,10}:AA[\w-]{33}|-----BEGIN [A-Z ]*PRIVATE KEY",
    "private link": r"claude\.ai/(?:artifact|chat)/[\w-]+|docs\.google\.com/(?:document|spreadsheets|presentation)/d/[\w-]+|docs\.google\.com/forms/d/(?!e/)[\w-]+|"
                    r"drive\.google\.com/(?:file|drive|open)[/?][^\s\"'<>]+|(?:create|play)\.kahoot\.it/[^\s\"'<>]+|(?:notebooklm|gemini)\.google\.com/(?:notebook|app|share)/[\w-]+|"
                    r"chatgpt\.com/(?:c|g|local|share)/[\w-]+|t\.me/(?:\+|joinchat/)[\w-]+|chat\.whatsapp\.com/\w+|meet\.google\.com/[a-z]{3}-[a-z-]+|zoom\.us/j/\d+",
    "folder on a computer": r"/Users/(?!runner|Shared)\w+/|C:\\Users\\\w+",
}
PUBLIC = ["claude.ai/artifact/6Yr47rRWnbuH51qit7gbtg"]  # stands in koly/ already
PACKED = (".zip", ".docx", ".xlsx", ".pptx", ".epub")
PHOTOS = (".jpg", ".jpeg", ".png", ".webp", ".heic", ".tif", ".tiff")


def git(*a, raw=False):
    out = subprocess.run(["git", "-c", "core.quotepath=off", *a], capture_output=True, check=True).stdout
    return out if raw else out.decode("utf-8", "replace")


def word(w):
    if re.fullmatch(r"[+\d\s()-]{7,}", w):
        return r"[\s()\-\u00a0]*".join(re.sub(r"\D", "", w))
    return r"(?<!\w)" + re.escape(w)


def read_words(name):
    path, top = Path(name).resolve(), Path(git("rev-parse", "--show-toplevel").strip()).resolve()
    if not path.is_file():
        sys.exit("STOP: the word list is missing")
    if top in path.parents:
        sys.exit("STOP: keep the word list outside the repository")
    words = [w.strip() for w in path.read_text(encoding="utf-8").splitlines() if w.strip()]
    if not words:
        sys.exit("STOP: the word list is empty")
    return path, "|".join(map(word, words))


def unpack(name, data):
    """The words inside a PDF or packed file, and whether a photo says where it was taken."""
    low = name.lower()
    if low.endswith(".pdf"):
        if not shutil.which("pdftotext"):
            return "", "can't read this PDF here: install poppler-utils"
        return subprocess.run(["pdftotext", "-", "-"], input=data, capture_output=True).stdout.decode("utf-8", "replace"), None
    if low.endswith(PACKED):
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            return "\n".join(re.sub(r"<[^>]+>", "", z.read(i).decode("utf-8", "ignore")) for i in z.infolist() if i.file_size < 20_000_000), None
    if low.endswith(PHOTOS):
        try:
            from PIL import Image
        except ImportError:
            return "", "can't look for a photo location here: pip install pillow"
        try:
            return "", "the photo says where it was taken" if dict(Image.open(io.BytesIO(data)).getexif().get_ifd(0x8825)) else None
        except Exception:
            return "", None
    return "", None


def main():
    args, oks, hook, newest = sys.argv[1:], list(PUBLIC), "--hook" in sys.argv, None
    args = [a for a in args if a != "--hook"]
    while "--ok" in args:
        i = args.index("--ok")
        oks.append(args[i + 1])
        del args[i:i + 2]
    if "--newest" in args:
        i = args.index("--newest")
        newest = args[i + 1]
        del args[i:i + 2]
    if len(args) != (0 if newest else 1):
        sys.exit(__doc__)
    checks = dict(ALWAYS)
    if not newest:
        path, checks["private word"] = read_words(args[0])
    checks = {k: re.compile(v, re.I if k == "private word" else 0) for k, v in checks.items()}
    which = ["HEAD", f"-{int(newest)}"] if newest else ["HEAD", "--not", "--remotes"]
    found = []

    def look(where, text):
        for ok in oks:
            text = text.replace(ok, " ")
        for kind, rx in checks.items():
            for m in rx.finditer(text):
                # GitHub's logs are public: there it never repeats what it found
                found.append((where, kind, "" if newest else text[max(0, m.start() - 30):m.end() + 30].replace("\n", " ").strip()))

    started = subprocess.run(["git", "rev-parse", "-q", "--verify", "HEAD"], capture_output=True).returncode == 0
    log = git("log", "--format=%h%x1f%ae%x1f%ce%x1f%an %cn %B%x1e", *which) if started else ""
    commits = [c.split("\x1f") for c in log.split("\x1e") if c.strip()]
    for h, author, sender, text in commits:
        h = h.strip()
        for who in {author, sender}:
            if not NOREPLY.fullmatch(who):
                found.append((f"commit {h}", "email address of the commit", "" if newest else who))
        look(f"commit {h}, message", text)
        name, lines = "", []
        for line in [*git("show", "--format=", "--unified=0", "--no-color", h).split("\n"), "+++ end"]:
            if line.startswith("+++ "):
                look(f"{h} {name}", "\n".join(lines))
                name, lines = line[4:].removeprefix("b/"), []
            elif line.startswith("+"):
                lines.append(line[1:])
        for name in git("show", "--format=", "--name-only", "--diff-filter=d", h).splitlines():
            look(f"{h} file name", name)
            if name.lower().endswith((".pdf", *PACKED, *PHOTOS)):
                text, problem = unpack(name, git("show", f"{h}:{name}", raw=True))
                look(f"{h} {name}", text)
                if problem and not (newest and problem.startswith("can't")):
                    found.append((f"{h} {name}", problem, ""))

    if hook:
        git("config", "user.name", "Edison Wu")
        git("config", "user.email", "46094117+eku279@users.noreply.github.com")
        file = Path(git("rev-parse", "--absolute-git-dir").strip()) / "hooks" / "pre-push"
        file.parent.mkdir(exist_ok=True)
        cmd = ["python3", str(Path(__file__).resolve()), str(path), *[x for ok in oks[len(PUBLIC):] for x in ("--ok", ok)]]
        file.write_text("#!/bin/sh\nexec " + shlex.join(cmd) + "\n", encoding="utf-8")
        file.chmod(0o755)
        print("From now on this runs before every push from this copy.")
    for where, kind, text in found[:40]:
        print(f"- {where}: {kind}" + (f": …{text}…" if text else ""))
    if found:
        sys.exit(f"STOP: {len(found)} private detail(s) in {len(commits)} commit(s). Don't push. Take them out of the commits themselves, not in a new one.")
    print(f"Nothing private found in {len(commits)} commit(s).")


main()
