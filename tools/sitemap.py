"""Write sitemap.xml, the list of pages that Google reads, and sitemap-main.xml, a short list with only the main pages. GitHub runs it every Monday; run it yourself after adding a page.

    python3 tools/sitemap.py

Every index.html is listed, and every other page that names itself in <link rel="canonical">.
Pages that only send the reader on, templates and pages marked noindex are left out.
The short list leaves out the single chapters, passages, topics, days, lessons and silly games: they are most of the long list,
and a new site gets only a few visits from Google a day. The Reformed Library writes a list of its own; robots.txt points to all three.
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HOME = "https://eku279.github.io/"


def address(page):
    path, text = page.relative_to(ROOT).as_posix(), page.read_text(encoding="utf-8")
    if 'http-equiv="refresh"' in text or re.search(r'name="robots"[^>]*noindex', text):
        return None
    own = re.search(r'<link rel="canonical" href="([^"]+)"', text)
    if own:
        return own[1]
    return HOME + path.removesuffix("index.html") if page.name == "index.html" else None


pages = sorted({a for p in ROOT.rglob("*.html") if ".git" not in p.parts and p.name != "template.html" and (a := address(p))})
main = [a for a in pages if not re.match(HOME + r"(chapters|sections|topics|english|silly|today)/.", a)]
for name, some in ("sitemap.xml", pages), ("sitemap-main.xml", main):
    (ROOT / name).write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"<url><loc>{a}</loc></url>\n" for a in some) + "</urlset>\n", encoding="utf-8")
    print(len(some), "pages in", name)
