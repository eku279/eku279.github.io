"""Check every link on the site. Ends with an error if a page or file is missing, so GitHub sends an email.

Links to this site are looked up in the folder. Links to other sites count as broken only when the
answer is "not found"; many sites turn scripts away, and that says nothing about the link.

    python3 tools/check_links.py [--here]     --here checks only this site's own files
"""
import re
import sys
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HOME = "https://eku279.github.io"
OTHER_REPOS = ("/reformed-library/", "/sound-shelf/")
LINK = re.compile(r"""(?:href|src)=\\?["']([^"'\\${}<>\s]+)|["'](https://eku279\.github\.io[^"'\\${}<>\s]*)["']""")


def found(url):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (link check for eku279.github.io)"})
        with urllib.request.urlopen(req, timeout=30):
            return True
    except urllib.error.HTTPError as e:
        return e.code not in (404, 410)
    except OSError:
        return True


def main():
    bad, outside = [], {}
    for page in sorted(ROOT.rglob("*.html")):
        name = page.relative_to(ROOT)
        text = re.sub(r"""<link\b[^>]*rel=["']preconnect["'][^>]*>""", "", page.read_text(encoding="utf-8"))   # only the name of a server, not a page
        for a, b in LINK.findall(text):
            link = (a or b).replace("&amp;", "&").split("#")[0]
            if not link or link.startswith(("data:", "mailto:", "tel:", "blob:")):
                continue
            if link.startswith(HOME):
                link = link[len(HOME):] or "/"
            if link.startswith("https://www.bible.com/") and name.parts[0] == "chapters" and not name.parts[1].endswith("-1"):
                continue   # over two thousand links made by one line of tools/readings.py: each book’s first chapter is enough
            if link.startswith("http"):
                outside.setdefault(link, name)
                continue
            if link.startswith(OTHER_REPOS):
                outside.setdefault(HOME + link, name)
                continue
            link = link.split("?")[0]
            target = ROOT / link.lstrip("/") if link.startswith("/") else page.parent / link
            if not (target.is_file() or (target / "index.html").is_file()):
                bad.append(f"{name}: {link}")
    for link in re.findall(r"""'(/[a-z][^'\s]*)'""", (ROOT / "next.js").read_text(encoding="utf-8")):
        path = re.split(r"[?#]", link)[0]
        if path.startswith(OTHER_REPOS):
            outside.setdefault(HOME + path, "next.js")
        elif not ((ROOT / path.lstrip("/")).is_file() or (ROOT / path.lstrip("/") / "index.html").is_file()):
            bad.append(f"next.js: {link}")
    if "--here" not in sys.argv:
        with ThreadPoolExecutor(8) as pool:
            for (link, name), ok in zip(outside.items(), pool.map(found, outside)):
                if not ok:
                    bad.append(f"{name}: {link}")
    print(f"{len(outside)} links to other sites, {len(bad)} broken links")
    for b in bad:
        print(f"::error::Broken link on {b}")
    sys.exit(bool(bad))


if __name__ == "__main__":
    main()
