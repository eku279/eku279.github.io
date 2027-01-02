"""The site's own address is https://edisonwu.org/ since January 2, 2027. The old one (the account name + .github.io) only sends visitors on.
Drafts and patches written before that day still carry the old address. This puts the new one in every text file:
    python3 tools/address.py                     the whole repository (the workflow "Address" does this after every push)
    python3 tools/address.py --check             only says where the old one still stands
    python3 tools/address.py some.patch a.html   single files, for example an older patch BEFORE `git apply`, so that it fits again
The name of the repository on GitHub (github.com/eku279/…) stays as it is."""
import re, subprocess, sys
from pathlib import Path

ROOT, OLD, NEW = Path(__file__).resolve().parent.parent, "eku279" + ".github.io", "edisonwu.org"
ADDRESS = re.compile(r"(?<!eku279/)(?<!claude/)" + re.escape(OLD) + r"(?!\.git)")


def main(args):
    check, files = "--check" in args, [Path(a) for a in args if a != "--check"]
    if not files:
        found = subprocess.run(["git", "grep", "-lIF", OLD], cwd=ROOT, capture_output=True, text=True).stdout.splitlines()
        files = [ROOT / f for f in found]
    hits = 0
    for f in files:
        text = f.read_bytes().decode("utf-8")
        new, n = ADDRESS.subn(NEW, text)
        if not n:
            continue
        hits += 1
        print(("old address in " if check else "changed ") + str(f))
        if not check:
            f.write_bytes(new.encode("utf-8"))
    print(f"address: {hits} file(s) " + ("with the old address" if check else "changed"))
    return 1 if check and hits else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
